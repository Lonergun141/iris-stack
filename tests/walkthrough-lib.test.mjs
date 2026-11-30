import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  SIGN_IN_MESSAGES, buildGuideHtml, containsSecret, describeBlockedNavigation, describeProblem, describeTarget,
  environmentLabel, escapeHtml, expandHome, findEnvironment, formatLongDate, isSignInHost, isSignInPath, redact,
  resolvePath, slugify, targetKind, validateConfig, validatePlan,
} from "../skills/iris-walkthrough/scripts/lib.mjs";

const STAGING = "https://stg.example.com";
const rawConfig = (overrides = {}) => ({
  environments: [
    { name: "Local", kind: "local", baseUrl: "http://localhost:3000", modes: ["smoke"] },
    { name: "Staging", kind: "staging", baseUrl: `${STAGING}/`, modes: ["smoke", "guide"] },
  ],
  workspaceLabel: "Company",
  signIn: { type: "redirect", hosts: ["*.signin.example", "*.example.com"], blockedHosts: ["app.example.com"] },
  ...overrides,
});
const config = validateConfig(rawConfig());

const basePlan = () => ({
  mode: "guide",
  baseUrl: `${STAGING}/`,
  workspace: "acme",
  title: "Booking approval",
  purpose: "Approve a booking.",
  whenToUse: "When a booking waits.",
  steps: [
    { action: "goto", path: "/{workspace}/settings", caption: "Open settings", expect: "Settings open." },
    { action: "click", target: { role: "button", name: "Save" }, caption: "Click Save", expect: "Saved appears." },
  ],
});
const problemsOf = (fn) => {
  try {
    fn();
  } catch (error) {
    return error.message;
  }
  return assert.fail("expected a problem");
};

// --- config ---

test("production, plain http and unknown kinds are refused", () => {
  for (const env of [
    { name: "Prod", kind: "production", baseUrl: "https://app.example.com" },
    { name: "Prod", baseUrl: "https://app.example.com" },
    { name: "Staging", kind: "staging", baseUrl: "http://stg.example.com" },
    { name: "Fake local", kind: "local", baseUrl: "https://app.example.com" },
    { name: "Trick", kind: "local", baseUrl: "http://localhost.example.com" },
    { name: "File", kind: "local", baseUrl: "file:///etc" },
  ]) {
    assert.throws(() => validateConfig(rawConfig({ environments: [env] })), /Invalid config/, JSON.stringify(env));
  }
});

test("loopback addresses are local", () => {
  for (const baseUrl of ["http://127.0.0.1:8000", "http://[::1]:8000", "http://app.localhost:3000"]) {
    validateConfig(rawConfig({ environments: [{ name: "Local", kind: "local", baseUrl }] }));
  }
});

test("redirect sign-in needs hosts, and a wildcard may not cover a whole ending", () => {
  assert.match(problemsOf(() => validateConfig(rawConfig({ signIn: { type: "redirect" } }))), /"signIn\.hosts" is required/);
  for (const host of ["*.com", "*", "https://x.example.com", "a/b"]) {
    assert.match(problemsOf(() => validateConfig(rawConfig({ signIn: { type: "redirect", hosts: [host] } }))), /must list host names/);
  }
  assert.match(problemsOf(() => validateConfig(rawConfig({ signIn: { type: "magic" } }))), /none, form or redirect/);
  assert.match(problemsOf(() => validateConfig(rawConfig({ signIn: { type: "form", submitButton: "(" } }))), /not a valid pattern/);
});

test("credentials may be typed only on listed hosts", () => {
  const { signIn } = config;
  assert.equal(isSignInHost("test.signin.example", signIn, "stg.example.com"), true);
  assert.equal(isSignInHost("auth.example.com", signIn, "stg.example.com"), true);
  for (const host of ["app.example.com", "accounts.google.com", "login.microsoftonline.com", "evil-signin.example", "example.com.evil.test"]) {
    assert.equal(isSignInHost(host, signIn, "stg.example.com"), false, host);
  }
});

test("form sign-in allows only the app's own host", () => {
  const { signIn } = validateConfig(rawConfig({ signIn: { type: "form" } }));
  assert.equal(isSignInHost("stg.example.com", signIn, "stg.example.com"), true);
  assert.equal(isSignInHost("accounts.google.com", signIn, "stg.example.com"), false);
});

test("signing-in paths match exactly, or below a trailing slash", () => {
  const { signIn } = validateConfig(rawConfig({ signIn: { type: "form", path: "/" } }));
  assert.equal(isSignInPath("/", signIn), true);
  assert.equal(isSignInPath("/home", signIn), false);
  assert.equal(isSignInPath("/auth/callback", signIn), true);
});

test("each mode runs only where the config allows it", () => {
  assert.equal(findEnvironment("guide", STAGING, config).name, "Staging");
  assert.equal(findEnvironment("smoke", "http://localhost:3000/x", config).name, "Local");
  assert.throws(() => findEnvironment("guide", "http://localhost:3000", config), /Guide creation can only run on https:\/\/stg\.example\.com/);
  assert.throws(() => findEnvironment("smoke", "https://app.example.com", config), /Smoke test can only run on/);
  assert.throws(() => findEnvironment("smoke", "http://stg.example.com", config), /Smoke test can only run on/);
  assert.throws(() => findEnvironment("toString", STAGING, config), /Unknown mode/);
  assert.throws(() => findEnvironment("guide", "not a url", config), /Not a valid URL/);
});

// --- plan ---

test("validatePlan normalizes baseUrl and keeps steps", () => {
  const plan = validatePlan(basePlan(), config);
  assert.equal(plan.baseUrl, STAGING);
  assert.equal(plan.steps.length, 2);
});

test("the older names company and linear still work", () => {
  const { workspace, ...rest } = basePlan();
  const plan = validatePlan({ ...rest, company: workspace, linear: { id: "ABC-1", title: "T" } }, config);
  assert.equal(plan.workspace, "acme");
  assert.equal(plan.ticket.id, "ABC-1");
  assert.equal(resolvePath("/{company}/a/{workspace}", "my co"), "/my%20co/a/my%20co");
});

test("workspace is needed only when a path uses it", () => {
  const plan = basePlan();
  delete plan.workspace;
  assert.match(problemsOf(() => validatePlan(plan, config)), /"workspace" is required/);
  plan.steps[0].path = "/settings";
  validatePlan(plan, config);
});

test("validatePlan reports every problem at once", () => {
  const plan = basePlan();
  plan.title = "";
  plan.steps[0] = { action: "goto", path: "https://app.example.com/x", caption: "Go", expect: "x" };
  plan.steps[1] = { action: "hover", caption: "", expect: "" };
  const message = problemsOf(() => validatePlan(plan, config));
  for (const part of [/"title" is required/, /Step 1: goto needs a "path"/, /Step 2: unknown action "hover"/, /Step 2: "caption" is required/]) {
    assert.match(message, part);
  }
});

test("validatePlan requires targets and values where the action needs them", () => {
  const plan = basePlan();
  plan.steps = [
    { action: "click", caption: "Click", expect: "x" },
    { action: "fill", target: { label: "Reason" }, caption: "Fill", expect: "x" },
  ];
  const message = problemsOf(() => validatePlan(plan, config));
  assert.match(message, /Step 1: click needs a "target"/);
  assert.match(message, /Step 2: fill needs a string "value"/);
});

test("steps-only needs no overview; blur is on by default and off only on request", () => {
  const { purpose, whenToUse, ...rest } = basePlan();
  const plan = validatePlan({ ...rest, layout: "steps-only" }, config);
  assert.deepEqual(plan.blur, { emails: true, names: [], selectors: [] });
  assert.equal(validatePlan({ ...basePlan(), blur: false }, config).blur, null);
  assert.match(problemsOf(() => validatePlan({ ...basePlan(), blur: { names: "x" } }, config)), /"blur\.names"/);
  assert.ok(purpose && whenToUse);
});

// --- secrets and words ---

test("secrets are found and redacted, quotes and backslashes included", () => {
  const plan = basePlan();
  plan.steps.push({ action: "fill", target: { label: "Password" }, value: "pw-123", caption: "x", expect: "x" });
  assert.equal(containsSecret(plan, ["qa@example.com", "pw-123"]), true);
  assert.equal(containsSecret(basePlan(), ["qa@example.com", "pw-123"]), false);
  assert.equal(containsSecret(basePlan(), ["", undefined]), false);
  assert.equal(containsSecret({ steps: [{ value: 'pa"ss' }] }, ['pa"ss']), true);
  assert.equal(containsSecret({ steps: [{ value: "c:\\pw" }] }, ["c:\\pw"]), true);
  assert.equal(redact("user qa@example.com pw pw-123", ["qa@example.com", "pw-123"]), "user ••• pw •••");
  assert.equal(redact(JSON.stringify({ error: 'typed pa"ss here' }), ['pa"ss']).includes('pa\\"ss'), false);
});

test("targets and problems speak plain language", () => {
  assert.equal(describeTarget({ role: "button", name: "Save" }), "the “Save” button");
  assert.equal(describeTarget({ role: "textbox", name: "Pool" }), "the “Pool” field");
  assert.equal(describeTarget({ role: "button", label: "Save" }), "the “Save” field");
  assert.equal(describeTarget({ text: "Saved" }), "the text “Saved”");
  assert.equal(describeProblem({ action: "click", target: { role: "button", name: "Publish" } }), "Could not find or use the “Publish” button.");
  assert.equal(describeProblem({ action: "waitFor", target: { text: "Saved" } }), "The text “Saved” never appeared.");
  assert.equal(describeProblem({ action: "goto", path: "/acme/x" }), "The page /acme/x did not open.");
  assert.equal(targetKind({ role: "textbox", placeholder: "Search" }), "placeholder");
  assert.equal(targetKind({ text: "Saved" }), "text");
  assert.equal(
    describeBlockedNavigation("https://app.example.com/acme/home", STAGING),
    "The page tried to open https://app.example.com, which is outside https://stg.example.com. The walkthrough stopped there.",
  );
});

test("labels, slugs, dates and home folder", () => {
  assert.equal(environmentLabel(config.environments[1]), "Staging — https://stg.example.com");
  assert.equal(slugify("Booking approval: ABC-123!"), "booking-approval-abc-123");
  assert.equal(slugify("!!!"), "walkthrough");
  assert.equal(formatLongDate(new Date(2026, 8, 25)), "September 25, 2026");
  assert.equal(expandHome("~/Downloads/a.pdf", "C:\\Users\\me"), "C:\\Users\\me/Downloads/a.pdf");
  assert.equal(expandHome("~\\a.pdf", "C:\\Users\\me"), "C:\\Users\\me\\a.pdf");
  assert.equal(expandHome("out/~a.pdf", "/home/me"), "out/~a.pdf");
});

test("sign-in refusals say email and password only", () => {
  assert.match(SIGN_IN_MESSAGES.noEmailForm, /I can't sign in with Google or any other SSO\/OAuth provider/);
  assert.match(SIGN_IN_MESSAGES.noPasswordStep, /I can't sign in with Google or any other SSO\/OAuth provider/);
  assert.match(SIGN_IN_MESSAGES.rejected, /email and password/);
});

// --- PDF page ---

const template = readFileSync(new URL("../skills/iris-walkthrough/TEMPLATE.html", import.meta.url), "utf8");
const passed = {
  login: { status: "passed", screenshot: "shots/00-sign-in.png" },
  steps: [
    { index: 1, status: "passed", screenshot: "shots/01.png" },
    { index: 2, status: "passed", screenshot: "shots/02.png" },
  ],
};
const build = ({ plan = basePlan(), results = passed, cfg = config, imageSrc = (rel) => `data:image/png;base64,${rel}`, tpl = template } = {}) =>
  buildGuideHtml({ template: tpl, plan: validatePlan(plan, cfg), config: cfg, results, date: "September 25, 2026", imageSrc });

test("fills every placeholder of the real template", () => {
  const html = build();
  assert.doesNotMatch(html, /\{\{[A-Z_]+\}\}/);
  for (const part of [/Guide creation/, /Staging — https:\/\/stg\.example\.com/, /<th>Company<\/th><td>acme/, /What you should see:<\/strong> Saved appears\./, /base64,shots\/02\.png/]) {
    assert.match(html, part);
  }
  assert.doesNotMatch(html, /Issues found|Ticket|Assumed rules/);
});

test("escapes plan text, and shows the ticket and assumptions when given", () => {
  const html = build({ plan: { ...basePlan(), title: "<script>alert(1)</script>", ticket: { id: "ABC-123", title: "T" }, assumptions: ["A rule."] } });
  assert.doesNotMatch(html, /<script>alert/);
  assert.match(html, /ABC-123 — T/);
  assert.match(html, /Assumed rules \(to confirm\).*A rule\./);
  assert.equal(escapeHtml(`<b a="1">'&'</b>`), "&lt;b a=&quot;1&quot;&gt;&#39;&amp;&#39;&lt;/b&gt;");
});

test("steps-only has no cover or overview", () => {
  const html = build({ plan: { ...basePlan(), layout: "steps-only" } });
  assert.doesNotMatch(html, /class="cover"|What it is/);
});

test("sign-in text follows the sign-in type", () => {
  assert.match(build(), /click <strong>Sign in<\/strong>/);
  assert.match(build({ cfg: validateConfig(rawConfig({ signIn: { type: "form", path: "/signin" } })) }), /stg\.example\.com\/signin and sign in/);
  assert.match(build({ cfg: validateConfig(rawConfig({ signIn: { type: "none" } })) }), /do not need to sign in/);
});

test("lists issues, not-run steps and missing screenshots in plain words", () => {
  const plan = basePlan();
  plan.steps.push({ action: "screenshot", caption: "Look", expect: "x" });
  const html = build({
    plan,
    results: {
      login: passed.login,
      steps: [
        { index: 1, status: "passed", screenshot: "shots/01.png" },
        { index: 2, status: "failed", problem: "Could not find or use the “Save” button." },
        { index: 3, status: "not-run" },
      ],
    },
  });
  for (const part of [/Issues found/, /Step 2 — Click Save:<\/strong> Could not find/, /Step 3 did not run because an earlier step failed\./, /this step did not run\./, /the page could not be captured\./]) {
    assert.match(html, part);
  }
  assert.match(build({ imageSrc: () => null }), /No screenshot — this step did not run\./);
});

test("refuses an unknown placeholder", () => {
  assert.throws(() => build({ tpl: "{{NOPE}}" }), /Template placeholder \{\{NOPE\}\} has no value/);
});
