// Checks every skill's shape: frontmatter, length, links, shared file, neutrality, traceability.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SKILLS = readdirSync(join(ROOT, "skills"));
const read = (path) => readFileSync(join(ROOT, path), "utf8").replace(/\r/g, "");
const files = (dir) =>
  readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((e) =>
    e.name === ".git" || e.name === "__pycache__" ? [] : e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]);
const slug = (heading) => heading.toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/\s/g, "-");
const headings = (path) => [...read(path).matchAll(/^#+ (.+)$/gm)].map((m) => slug(m[1]));

test("there are six skills, all prefixed", () => {
  assert.equal(SKILLS.length, 6);
  for (const name of SKILLS) assert.match(name, /^iris-[a-z-]+$/);
});

for (const name of SKILLS) {
  const path = `skills/${name}/SKILL.md`;
  test(`${name}: frontmatter, length, detection step`, () => {
    const text = read(path);
    const [, front] = text.match(/^---\n([\s\S]*?)\n---\n/);
    assert.match(front, new RegExp(`^name: ${name}$`, "m"));
    const description = front.match(/^description: (.+)$/m)[1];
    assert.ok(description.length <= 1024, `description is ${description.length} characters`);
    assert.doesNotMatch(description, /: /, "a colon and space breaks plain YAML");
    assert.match(description, /Use (when|this)/);
    assert.match(description, /Do NOT use/);
    assert.ok(text.split("\n").length < 300, "SKILL.md must stay under 300 lines");
    assert.match(text, /^## (Step )?0[.:]/m, "no detection step");
    assert.match(text, /project-profile\.md/);
  });

  test(`${name}: SKILL.md and its description name no framework`, () => {
    const body = read(path).replace(/PLAYWRIGHT_MODULE_DIR|Playwright/g, ""); // the walkthrough's own engine
    assert.doesNotMatch(body, /\b(Django|Next\.js|React|Vue|Rails|Laravel|Spring|FastAPI|Express|Celery|pytest|vitest|jest|Tailwind|Linear)\b/);
  });

  test(`${name}: the shared profile file is identical`, () => {
    assert.equal(read(`skills/${name}/references/project-profile.md`), read("skills/iris-tdd/references/project-profile.md"));
  });
}

test("guides shared by the two build skills are identical", () => {
  for (const f of ["dx.md", "ax.md"]) {
    assert.equal(read(`skills/iris-build-backend/references/${f}`), read(`skills/iris-build-frontend/references/${f}`), f);
  }
});

test("every relative link points at a file", () => {
  for (const path of files(".").filter((p) => p.endsWith(".md"))) {
    for (const [, target] of read(path).matchAll(/\]\((?!https?:)([^)#\s]+)(?:#[^)]*)?\)/g)) {
      assert.ok(existsSync(join(ROOT, dirname(path), target)), `${path} -> ${target}`);
    }
  }
});

test("every reference is reachable from its SKILL.md or sits in stacks/", () => {
  for (const name of SKILLS) {
    const all = read(`skills/${name}/SKILL.md`);
    for (const path of files(`skills/${name}/references`)) {
      const rel = relative(join(ROOT, "skills", name), join(ROOT, path)).replace(/\\/g, "/");
      assert.ok(rel.startsWith("references/stacks/") || all.includes(rel), `${name}: ${rel} is never mentioned`);
    }
    if (existsSync(join(ROOT, "skills", name, "references", "stacks"))) assert.match(all, /references\/stacks\//);
  }
});

// Words that must never appear here live outside the repository, one pattern per line.
const BANNED_FILE = join(homedir(), ".iris", "banned-words.txt");
test("no private words are here", { skip: existsSync(BANNED_FILE) ? false : `no ${BANNED_FILE}` }, () => {
  const lines = readFileSync(BANNED_FILE, "utf8").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const banned = new RegExp(lines.join("|"), "i");
  for (const path of files(".")) {
    const hit = banned.exec(read(path))?.[0];
    assert.equal(hit, undefined, `${path}: ${hit}`);
  }
});

test("the traceability table accounts for every original rule, and every target exists", () => {
  const expected = { B: 85, F: 69, T: 23, P: 36, S: 77, W: 45, X: 24 };
  const rows = [...read("docs/traceability.md").matchAll(/^\| ([A-Z])(\d+) \| (.+?) \| ([KGD]) \| (.+?) \|$/gm)];
  const seen = new Set();
  for (const [, letter, number, , kind, where] of rows) {
    const id = letter + number;
    assert.ok(!seen.has(id), `${id} is listed twice`);
    seen.add(id);
    if (kind === "D") {
      assert.match(where, /Dropped: .{10,}/, `${id} needs a drop reason`);
      continue;
    }
    const targets = [...where.matchAll(/`([^`#]+)(?:#([^`]+))?`/g)];
    assert.ok(targets.length, `${id} has no location`);
    for (const [, file, anchor] of targets) {
      assert.ok(existsSync(join(ROOT, file)), `${id}: ${file} does not exist`);
      if (anchor) assert.ok(headings(file).includes(anchor), `${id}: no heading #${anchor} in ${file}`);
    }
  }
  for (const [letter, count] of Object.entries(expected)) {
    for (let n = 1; n <= count; n++) assert.ok(seen.has(letter + n), `${letter}${n} is missing`);
  }
  assert.equal(seen.size, Object.values(expected).reduce((a, b) => a + b));
});
