"""Django rules for check_diff.py: rules 3 to 6, on added lines only."""

from __future__ import annotations

import ast
import re
from pathlib import PurePosixPath

from check_diff import ChangedFile, Finding

API_PARTS = {"api", "api_routes", "views", "routers", "endpoints"}
API_FILES = {"api.py", "views.py", "router.py", "routers.py", "endpoints.py"}
OBJECTS_WRITES = {"create", "update", "bulk_create", "bulk_update", "delete", "update_or_create", "get_or_create"}
MONEY_WORDS = re.compile(
    r"amount|pay|salary|wage|rate|price|cost|total|gross|net|tax|deduction|balance|fee|premium|allowance|bonus",
    re.IGNORECASE,
)


def find_roots(tracked: list[str]) -> list[str]:
    parents = [str(PurePosixPath(p).parent) for p in tracked if PurePosixPath(p).name == "manage.py"]
    return ["" if parent == "." else parent for parent in parents]


def is_api_module(path: str) -> bool:
    parts = path.split("/")
    return parts[-1] in API_FILES or any(p in API_PARTS for p in parts[:-1])


def nested_imports(tree: ast.AST) -> list[ast.stmt]:
    found: dict[int, ast.stmt] = {}
    for node in ast.walk(tree):
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            for child in ast.walk(node):
                if isinstance(child, (ast.Import, ast.ImportFrom)):
                    found[id(child)] = child
    return list(found.values())


def orm_write(call: ast.Call) -> str | None:
    func = call.func
    if not isinstance(func, ast.Attribute):
        return None
    owner = func.value
    if func.attr in OBJECTS_WRITES and isinstance(owner, ast.Attribute) and owner.attr == "objects":
        return f".objects.{func.attr}()"
    if func.attr in {"update", "delete", "bulk_create", "bulk_update"} and isinstance(owner, ast.Call):
        inner = owner.func
        if isinstance(inner, ast.Attribute) and inner.attr in {"filter", "exclude", "all", "select_for_update"}:
            return f".{inner.attr}(...).{func.attr}()"
    if func.attr == "save" or (func.attr == "delete" and not call.args):
        return f".{func.attr}()"
    return None


def handler_is_blind(handler: ast.ExceptHandler) -> bool:
    if handler.type is None:
        return True
    names = handler.type.elts if isinstance(handler.type, ast.Tuple) else [handler.type]
    if not any(isinstance(n, ast.Name) and n.id in {"Exception", "BaseException"} for n in names):
        return False
    for node in ast.walk(handler):
        if isinstance(node, ast.Raise):
            return False
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute) and node.func.attr == "exception":
            return False
    return True


def check_file(file: ChangedFile) -> list[Finding]:
    if not file.path.endswith(".py"):
        return []
    try:
        tree = ast.parse(file.text)
    except SyntaxError as exc:
        return [Finding("FAIL", file.path, exc.lineno or 0, "syntax", str(exc.msg))]

    findings: list[Finding] = []

    def fail(line: int, rule: str, fix: str) -> None:
        findings.append(Finding("FAIL", file.path, line, rule, fix))

    nodes = [n for n in ast.walk(tree) if getattr(n, "lineno", None) in file.added]
    calls = [n for n in nodes if isinstance(n, ast.Call)]
    if not file.is_test:
        if is_api_module(file.path):
            for call in calls:
                what = orm_write(call)
                if what:
                    fail(call.lineno, "api-orm-write",
                         f"{what} in an API module; move the write into a service/command")
        for node in nested_imports(tree):
            if node.lineno in file.added and not file.marked(node.lineno, "lazy-import:"):
                fail(node.lineno, "call-time-import",
                     "import at module top, or mark '# lazy-import: <reason>' if a project rule needs it")
        for call in calls:
            if file.marked(call.lineno, "float-ok:"):
                continue
            name = getattr(call.func, "id", None) or getattr(call.func, "attr", None)
            if isinstance(call.func, ast.Name) and name == "float" and call.args:
                arg = ast.get_source_segment(file.text, call.args[0]) or ""
                if MONEY_WORDS.search(arg):
                    fail(call.lineno, "float-money",
                         f"float({arg}) on a money value; keep Decimal (or '# float-ok: <reason>')")
            elif name == "FloatField":
                fail(call.lineno, "float-field",
                     "FloatField added; use DecimalField for money (or '# float-ok: <reason>')")

    for node in nodes:  # blind exceptions count in tests too
        if isinstance(node, ast.ExceptHandler) and handler_is_blind(node) \
                and not file.marked(node.lineno, "noqa: BLE001"):
            fail(node.lineno, "blind-except", "catch the specific exception, re-raise, or call logger.exception()")
    return findings


def check_change(source: list[ChangedFile], folder: str) -> list[Finding]:
    if any(PurePosixPath(f.path).name == "models.py" or "/models/" in f.path for f in source):
        return [Finding("WARN", folder, 0, "models-changed",
                        "models changed; run makemigrations --check and commit the migration")]
    return []
