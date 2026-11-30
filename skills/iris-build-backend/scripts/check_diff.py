#!/usr/bin/env python3
"""Diff checker for the iris-build-backend rules, for any language.

Checks only what the current change adds or grows, never untouched code.
Standard library only.

    python check_diff.py --repo <root> [--base <ref>] [--dir <backend root>]
                         [--stack auto|none|<name>] [--allow-bucket <name>]
                         [--oversized 900] [--new-file 600]

A stack plugin is a stack_<name>.py next to this file with:
    find_roots(tracked_paths) -> list of folders that hold this stack
    check_file(file) -> findings        check_change(source_files, folder) -> findings

Exit code 0 = PASS (warnings allowed), 1 = at least one FAIL, 2 = could not run.
"""

from __future__ import annotations

import argparse
import importlib
import re
import subprocess
import sys
from dataclasses import dataclass, field
from pathlib import Path, PurePosixPath

VAGUE_NAMES = {"utils", "util", "helpers", "helper", "shared", "common", "misc", "manager"}
SOURCE_SUFFIXES = {
    ".c", ".cc", ".cjs", ".cpp", ".cs", ".dart", ".ex", ".exs", ".go", ".h", ".hpp", ".java", ".js", ".jsx", ".kt",
    ".kts", ".mjs", ".php", ".py", ".rb", ".rs", ".scala", ".svelte", ".swift", ".ts", ".tsx", ".vue",
}
SKIPPED_DIRS = {"migrations", "migrate", "node_modules", "vendor", "dist", "generated", "__generated__"}
GENERATED = re.compile(r"(_pb2(_grpc)?\.py|\.pb\.go|\.g\.dart|\.gen\.[a-z]+|\.min\.js|\.d\.ts)$")
TEST_DIRS = {"test", "tests", "__tests__", "spec", "specs"}
TEST_FILE = re.compile(
    r"^(test_.+|conftest\.py|.+_test\.\w+|.+_spec\.rb|.+\.(test|spec)\.\w+|.+Tests?\.(java|kt|cs|scala|swift|php))$"
)


@dataclass
class Finding:
    level: str  # FAIL or WARN
    path: str
    line: int
    rule: str
    fix: str

    def __str__(self) -> str:
        where = f"{self.path}:{self.line}" if self.line else self.path
        return f"{self.level}  {where}  [{self.rule}]  {self.fix}"


@dataclass
class ChangedFile:
    path: str
    text: str
    old: str | None  # None = not on the base
    added: set[int] = field(default_factory=set)  # added line numbers

    @property
    def is_new(self) -> bool:
        return self.old is None

    @property
    def is_test(self) -> bool:
        parts = self.path.split("/")
        return any(p in TEST_DIRS for p in parts[:-1]) or bool(TEST_FILE.match(parts[-1]))

    def marked(self, lineno: int, marker: str) -> bool:
        lines = self.text.splitlines()
        return 0 < lineno <= len(lines) and marker in lines[lineno - 1]


def git(repo: Path, *args: str, check: bool = True) -> str:
    proc = subprocess.run(
        ["git", "-C", str(repo), "-c", "core.quotepath=off", *args],
        capture_output=True, text=True, encoding="utf-8", errors="replace",
    )
    if check and proc.returncode != 0:
        raise RuntimeError(f"git {' '.join(args)} failed: {proc.stderr.strip()}")
    return proc.stdout if proc.returncode == 0 else ""


def resolve_base(repo: Path, base: str | None) -> str:
    if base:
        candidates = [base]
    else:
        default = git(repo, "symbolic-ref", "--quiet", "--short", "refs/remotes/origin/HEAD", check=False).strip()
        candidates = [c for c in (default, "origin/main", "origin/master", "main", "master") if c]
    for ref in candidates:
        if git(repo, "rev-parse", "--verify", "--quiet", f"{ref}^{{commit}}", check=False).strip():
            merge_base = git(repo, "merge-base", "HEAD", ref, check=False).strip()
            if merge_base:
                return merge_base
    raise RuntimeError(f"no base ref found (tried {', '.join(candidates)}); pass --base <ref>")


def load_plugins() -> dict[str, object]:
    names = sorted(p.stem.removeprefix("stack_") for p in Path(__file__).resolve().parent.glob("stack_*.py"))
    return {name: importlib.import_module(f"stack_{name}") for name in names}


def choose(repo: Path, plugins: dict, stack: str, wanted: str | None) -> tuple[str, str]:
    """The (stack, folder) to check. The folder is the one given, else the stack's only root, else everything."""
    if stack not in {"auto", "none", *plugins}:
        raise RuntimeError(f"unknown stack {stack}; have: auto, none, {', '.join(plugins)}")
    folder = (wanted or "").replace("\\", "/").strip("/")
    folder = "" if folder == "." else folder
    if folder and not (repo / folder).is_dir():
        raise RuntimeError(f"no folder {folder} in {repo}; pass --dir <backend root>")
    if stack == "none":
        return stack, folder
    tracked = git(repo, "ls-files").splitlines()
    roots = [(name, root) for name, plugin in plugins.items() if stack in {"auto", name}
             for root in plugin.find_roots(tracked)]
    if wanted:
        names = [name for name, root in roots if root == folder]
        return (stack if stack != "auto" else names[0] if names else "none"), folder
    if len(roots) > 1:
        shown = ", ".join(f"{name} in {root or '.'}" for name, root in roots)
        raise RuntimeError(f"several backend roots ({shown}); pass --dir <backend root>")
    if roots:
        return roots[0]
    return ("none" if stack == "auto" else stack), ""


def is_checked(path: str) -> bool:
    parts = path.split("/")
    return (PurePosixPath(path).suffix in SOURCE_SUFFIXES
            and not any(p in SKIPPED_DIRS for p in parts[:-1])
            and not GENERATED.search(parts[-1]))


def changed_files(repo: Path, base: str, folder: str) -> list[ChangedFile]:
    scope = ["--", f"{folder}/"] if folder else []
    added: dict[str, set[int]] = {}
    current: str | None = None
    for line in git(repo, "diff", "--unified=0", "--no-renames", base, *scope).splitlines():
        if line.startswith("+++ "):
            target = line[4:].strip().strip('"')
            current = target[2:] if target.startswith("b/") else None
            if current:
                added.setdefault(current, set())
        elif line.startswith("@@") and current:
            m = re.search(r"\+(\d+)(?:,(\d+))?", line)
            if m:
                start, count = int(m.group(1)), int(m.group(2) or "1")
                added[current].update(range(start, start + count))
    for path in git(repo, "ls-files", "--others", "--exclude-standard", *scope).splitlines():
        added[path.strip()] = set()

    files = []
    for path, lines in sorted(added.items()):
        file = repo / path
        if not is_checked(path) or not file.is_file():
            continue  # not source, or deleted
        text = file.read_text(encoding="utf-8", errors="replace")
        proc = subprocess.run(["git", "-C", str(repo), "show", f"{base}:{path}"],
                              capture_output=True, text=True, encoding="utf-8", errors="replace")
        old = proc.stdout if proc.returncode == 0 else None
        if old is None:
            lines = set(range(1, len(text.splitlines()) + 1))
        files.append(ChangedFile(path, text, old, lines))
    return files


def check_size(file: ChangedFile, oversized: int, new_limit: int) -> list[Finding]:
    now = len(file.text.splitlines())
    if file.old is None:
        if now > new_limit and not file.is_test:
            return [Finding("FAIL", file.path, 0, "new-file-size",
                            f"new file is {now} lines (limit {new_limit}); split by responsibility")]
        return []
    before = len(file.old.splitlines())
    if before > oversized and now > before:
        if file.is_test:
            return [Finding("WARN", file.path, 0, "oversized-test-grew",
                            f"{before} -> {now} lines; put new tests beside the feature")]
        return [Finding("FAIL", file.path, 0, "oversized-grew",
                        f"{before} -> {now} lines; extract the code you touch so net change <= 0")]
    if before <= oversized < now and not file.is_test:
        return [Finding("FAIL", file.path, 0, "crossed-oversized",
                        f"{before} -> {now} lines crosses {oversized}; put new behaviour in a feature module")]
    return []


def check_bucket(repo: Path, base: str, folder: str, file: ChangedFile, allowed: set[str]) -> list[Finding]:
    """A new bucket module, or a bucket folder the base does not have. An existing bucket folder is fine."""
    if not file.is_new:
        return []
    vague = VAGUE_NAMES - allowed
    parts = file.path.split("/")
    skip = len(folder.split("/")) if folder else 0
    names = [parts[i] for i in range(skip, len(parts) - 1)
             if parts[i].lower() in vague
             and not git(repo, "ls-tree", "-d", base, "/".join(parts[: i + 1]), check=False).strip()]
    stem = parts[-1].split(".")[0]
    if stem.lower() in vague:
        names.append(stem)
    if not names:
        return []
    return [Finding("FAIL", file.path, 0, "vague-bucket",
                    f"new '{names[-1]}' bucket; name it after the capability it owns")]


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--repo", default=".", help="repository root (default: current folder)")
    parser.add_argument("--base", help="git ref to compare with (default: the remote's default branch)")
    parser.add_argument("--dir", help="backend folder (default: what the stack plugin finds, else the whole repository)")
    parser.add_argument("--stack", default="auto", help="auto, none, or the name of a stack plugin")
    parser.add_argument("--allow-bucket", action="append", default=[], help="bucket name the project accepts")
    parser.add_argument("--oversized", type=int, default=900, help="a file above this may not grow")
    parser.add_argument("--new-file", type=int, default=600, help="line limit for a new file")
    args = parser.parse_args()

    try:
        repo = Path(git(Path(args.repo), "rev-parse", "--show-toplevel").strip())
        base = resolve_base(repo, args.base)
        plugins = load_plugins()
        stack, folder = choose(repo, plugins, args.stack, args.dir)
        files = changed_files(repo, base, folder)
    except RuntimeError as exc:
        print(f"ERROR  {exc}")
        return 2

    plugin = plugins.get(stack)
    allowed = {name.lower() for name in args.allow_bucket}
    findings: list[Finding] = []
    for file in files:
        findings += check_size(file, args.oversized, args.new_file)
        findings += check_bucket(repo, base, folder, file, allowed)
        if plugin:
            findings += plugin.check_file(file)

    source = [f for f in files if not f.is_test]
    if source and len(source) == len(files):
        findings.append(Finding("WARN", folder or ".", 0, "no-tests",
                                "code changed but no test file changed; add or update a test"))
    if plugin:
        findings += plugin.check_change(source, folder or ".")

    print(f"base {base[:12]}  |  stack {stack}  |  {len(files)} changed source file(s) under {folder or '.'}/")
    for finding in findings:
        print(finding)
    fails = sum(f.level == "FAIL" for f in findings)
    print(f"{'FAIL' if fails else 'PASS'}  {fails} fail, {len(findings) - fails} warn")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.dont_write_bytecode = True  # keep the installed skill folder clean
    sys.modules.setdefault("check_diff", sys.modules["__main__"])  # plugins import Finding from here
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8", errors="replace")
    sys.exit(main())
