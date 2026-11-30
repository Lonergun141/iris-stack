// Browser tests route every request to fixture pages, so no real app or network is used.
// Run with: PLAYWRIGHT_MODULE_DIR=<folder whose node_modules has playwright> node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const skip = process.env.PLAYWRIGHT_MODULE_DIR ? false : "set PLAYWRIGHT_MODULE_DIR to run browser tests";
const EMAIL = "qa@example.com";
const PASSWORD = "pw-123";
const TIMEOUTS = { login: 4_000, step: 2_000, settle: 200 };
const APP = "stg.example.com";

async function load() {
  const { loadPlaywright } = await import("../skills/iris-walkthrough/scripts/load-playwright.mjs");
  const { runWalkthrough } = await import("../skills/iris-walkthrough/scripts/run-walkthrough.mjs");
  return { chromium: loadPlaywright().chromium, runWalkthrough };
}

const requestedHosts = [];

const passwordForm = (next, hidden = true) =>
  `<label>Email <input name="email"></label>
   ${hidden ? `<button onclick="document.getElementById('pw').hidden = false">Continue with email</button>` : ""}
   <div id="pw" ${hidden ? "hidden" : ""}>
     <label>Password <input name="password" type="password"></label>
     <button onclick="document.querySelector('[name=password]').value === '${PASSWORD}' ? ${next} : document.body.append('Wrong email or password')">Sign in</button>
   </div>`;

function fixtureRoutes(flow) {
  const signInPage = {
    "google-only": `<button>Continue with Google</button>`,
    "sso-after-email": `<label>Email <input name="email"></label><button onclick="location.href = 'https://login.idp-fake.test/'">Continue with email</button>`,
  }[flow] ?? passwordForm(`location.href = 'https://${APP}/auth/callback'`);
  const login = {
    form: passwordForm("location.href = '/acme/home'", false),
    "form-same-address": passwordForm("document.body.innerHTML = '<nav id=menu>Menu</nav>'", false),
    "form-redirects-to-google": `<script>location.href = 'https://accounts.google.com/'</script>`,
    "google-redirect": `<button onclick="location.href = 'https://accounts.google.com/'">Sign in</button>`,
    "blocked-host": `<button onclick="location.href = 'https://app.example.com/login'">Sign in</button>`,
  }[flow] ?? `<button onclick="location.href = 'https://test.signin.example/'">Sign in</button>`;
  const pages = {
    [`${APP}/login`]: login,
    "app.example.com/login": passwordForm("0"),
    "accounts.google.com/": `<input type="email" aria-label="Email or phone"><button>Next</button>`,
    "login.idp-fake.test/": `<label>Password <input name="password" type="password"></label><button>Sign in</button>`,
    "test.signin.example/": signInPage,
    [`${APP}/auth/callback`]: `<script>location.href = '/acme/home'</script>`,
    [`${APP}/acme/home`]: `<h1>Home</h1>`,
    [`${APP}/frame`]: `<p style="font-size:30px">inner@example.com</p>`,
    [`${APP}/acme/people`]: `<h1>People</h1><p>someone@example.com</p><p>Ana  Cruz</p><input value="field@example.com"><iframe src="/frame"></iframe>`,
    [`${APP}/acme/settings`]: `<h1>Settings</h1>
      <label>Reason <input name="reason"></label>
      <button onclick="document.getElementById('msg').textContent = 'Saved'">Save</button>
      <p id="msg"></p>
      <a href="https://app.example.com/acme/home">Production</a>
      <button onclick="fetch('/close-me')">Close window</button>`,
  };
  return (route) => {
    const url = new URL(route.request().url());
    requestedHosts.push(url.host);
    // Simulates the page dying mid-run (crash or closed tab), so screenshots fail.
    if (url.pathname === "/close-me") return route.request().frame().page().close();
    const body = pages[url.host + url.pathname];
    return body === undefined
      ? route.fulfill({ status: 404, contentType: "text/html", body: "<h1>Not found</h1>" })
      : route.fulfill({ status: 200, contentType: "text/html", body: `<!doctype html><html><body>${body}</body></html>` });
  };
}

const redirectSignIn = { type: "redirect", hosts: ["*.signin.example", "*.example.com"], blockedHosts: ["app.example.com"] };
const configWith = (signIn) => ({
  environments: [{ name: "Staging", kind: "staging", baseUrl: `https://${APP}`, modes: ["smoke", "guide"] }],
  signIn,
});
const planWith = (steps, extra = {}) => ({
  mode: "guide", baseUrl: `https://${APP}`, workspace: "acme", title: "Booking approval",
  purpose: "Approve a booking.", whenToUse: "When a booking waits.", beforeYouStart: ["You need access."], steps, ...extra,
});

const goodSteps = [
  { action: "goto", path: "/{workspace}/settings", caption: "Open Settings", expect: "The page opens." },
  { action: "fill", target: { label: "Reason" }, value: "30", caption: "Enter 30", expect: "The field shows 30." },
  { action: "click", target: { role: "button", name: "Save" }, caption: "Click Save", expect: "A Saved message appears." },
  { action: "waitFor", target: { text: "Saved" }, caption: "Check the message", expect: "Saved is shown." },
];
const brokenSteps = [
  goodSteps[0],
  { action: "click", target: { role: "button", name: "Publish" }, caption: "Click Publish", expect: "It publishes." },
  goodSteps[1],
];

async function run(flow, steps, { signIn = redirectSignIn, plan: planExtra, ...overrides } = {}) {
  const { chromium, runWalkthrough } = await load();
  const outDir = mkdtempSync(join(tmpdir(), "walk-"));
  const plan = planWith(steps, planExtra);
  writeFileSync(join(outDir, "plan.json"), JSON.stringify(plan));
  const go = () => runWalkthrough({
    plan, config: configWith(signIn), outDir, email: EMAIL, password: PASSWORD, chromium, timeouts: TIMEOUTS,
    prepareContext: (context) => context.route("**/*", fixtureRoutes(flow)),
    ...overrides,
  });
  return { outDir, run: go };
}
const statuses = (results) => results.steps.map((s) => s.status);

test("hosted sign-in: runs every step and screenshots each one", { skip }, async () => {
  const { outDir, run: go } = await run("normal", goodSteps);
  assert.deepEqual(statuses(await go()), ["passed", "passed", "passed", "passed"]);
  for (const shot of ["00-sign-in", "01", "02", "03", "04"]) assert.ok(existsSync(join(outDir, "shots", `${shot}.png`)), `${shot}.png missing`);
  assert.doesNotMatch(readFileSync(join(outDir, "results.json"), "utf8"), new RegExp(`${EMAIL}|${PASSWORD}`));
});

test("same-site form sign-in works", { skip }, async () => {
  const { run: go } = await run("form", goodSteps, { signIn: { type: "form" } });
  assert.deepEqual(statuses(await go()), ["passed", "passed", "passed", "passed"]);
});

test("form sign-in that keeps its address works with successSelector", { skip }, async () => {
  const { run: go } = await run("form-same-address", goodSteps, { signIn: { type: "form", successSelector: "#menu" } });
  assert.deepEqual(statuses(await go()), ["passed", "passed", "passed", "passed"]);
});

test("a wrong password in a form fails clearly", { skip }, async () => {
  const { run: go } = await run("form", goodSteps, { signIn: { type: "form" }, password: "wrong" });
  await assert.rejects(go(), /Sign-in failed with that email and password/);
});

test("a form page that jumps to Google gets no credentials", { skip }, async () => {
  const { run: go } = await run("form-redirects-to-google", goodSteps, { signIn: { type: "form" } });
  await assert.rejects(go(), /no email and password option/);
});

test("public pages need no credentials", { skip }, async () => {
  const { outDir, run: go } = await run("normal", goodSteps, { signIn: { type: "none" }, email: undefined, password: undefined });
  const results = await go();
  assert.equal(results.login.status, "not-needed");
  assert.deepEqual(statuses(results), ["passed", "passed", "passed", "passed"]);
  const { html } = await render(outDir);
  assert.match(html, /do not need to sign in/);
});

test("a Google-only sign-in page stops with the email and password message", { skip }, async () => {
  const { run: go } = await run("google-only", goodSteps);
  await assert.rejects(go(), /I can't sign in with Google or any other SSO\/OAuth provider/);
});

test("never types the email into a Google page or a blocked host", { skip }, async () => {
  for (const flow of ["google-redirect", "blocked-host"]) {
    const { run: go } = await run(flow, goodSteps);
    await assert.rejects(go(), /no email and password option/, flow);
  }
});

test("never types the password into an SSO provider's page", { skip }, async () => {
  const { run: go } = await run("sso-after-email", goodSteps);
  await assert.rejects(go(), /This account did not ask for a password/);
});

test("a wrong password fails clearly instead of hanging", { skip }, async () => {
  const { run: go } = await run("normal", goodSteps, { password: "wrong-pw" });
  await assert.rejects(go(), /Sign-in failed with that email and password/);
});

test("a plan or config with the password is refused before the browser starts", { skip }, async () => {
  const leaky = [...goodSteps, { action: "fill", target: { label: "Reason" }, value: PASSWORD, caption: "x", expect: "x" }];
  const { outDir, run: go } = await run("normal", leaky);
  await assert.rejects(go(), /contains the sign-in email or password/);
  assert.equal(existsSync(join(outDir, "results.json")), false);
  const inConfig = await run("normal", goodSteps, { signIn: { ...redirectSignIn, openButton: PASSWORD } });
  await assert.rejects(inConfig.run(), /contains the sign-in email or password/);
  assert.equal(existsSync(join(inConfig.outDir, "config.json")), false);
});

test("a mid-flow failure keeps its screenshot and marks later steps not run", { skip }, async () => {
  const { outDir, run: go } = await run("normal", brokenSteps);
  const results = await go();
  assert.deepEqual(statuses(results), ["passed", "failed", "not-run"]);
  assert.equal(results.steps[1].problem, "Could not find or use the “Publish” button.");
  assert.ok(existsSync(join(outDir, "shots", "02.png")), "failure screenshot missing");
});

test("a step that leaves the allowed site is blocked and reported", { skip }, async () => {
  requestedHosts.length = 0;
  const { run: go } = await run("normal", [
    goodSteps[0],
    { action: "click", target: { role: "link", name: "Production" }, caption: "Click Production", expect: "x" },
    { action: "screenshot", caption: "Look", expect: "x" },
  ]);
  const results = await go();
  assert.deepEqual(statuses(results), ["passed", "failed", "not-run"]);
  assert.match(results.steps[1].problem, /The page tried to open https:\/\/app\.example\.com/);
  assert.equal(requestedHosts.includes("app.example.com"), false, "production was requested");
});

test("a failed step whose screenshot cannot be taken records no screenshot", { skip }, async () => {
  const { outDir, run: go } = await run("normal", [
    goodSteps[0],
    { action: "click", target: { role: "button", name: "Close window" }, caption: "Close the window", expect: "x" },
    { action: "waitFor", target: { text: "Saved" }, caption: "Look", expect: "x" },
  ]);
  const results = await go();
  assert.equal(results.steps[2].status, "failed");
  assert.equal("screenshot" in results.steps[2], false);
  assert.equal(existsSync(join(outDir, "shots", "03.png")), false);
});

const peopleStep = { action: "goto", path: "/{workspace}/people", caption: "Open People", expect: "People." };

test("emails, names and input values are blurred, inside frames too", { skip }, async () => {
  const { run: go } = await run("normal", [peopleStep], { plan: { blur: { names: ["ana cruz"] } } });
  const results = await go();
  assert.equal(results.steps[0].status, "passed");
  assert.equal(results.steps[0].blurred, 4, "page email, name, field, frame email");
});

test("a bad blur selector fails the step and leaves no screenshot", { skip }, async () => {
  const { outDir, run: go } = await run("normal", [peopleStep], { signIn: { type: "none" }, plan: { blur: { selectors: ["[[nope"] } } });
  const results = await go();
  assert.equal(results.steps[0].status, "failed");
  assert.match(results.steps[0].problem, /Personal details could not be hidden/);
  assert.equal(existsSync(join(outDir, "shots", "01.png")), false);
});

async function render(outDir) {
  const { renderGuide } = await import("../skills/iris-walkthrough/scripts/render-pdf.mjs");
  const { chromium } = await load();
  const pdfPath = join(outDir, "out", "guide.pdf");
  await renderGuide({ outDir, pdfPath, chromium, date: new Date(2026, 8, 25) });
  return { pdf: readFileSync(pdfPath), html: readFileSync(join(outDir, "guide.html"), "utf8") };
}

test("renders a PDF with screenshots and no credentials", { skip }, async () => {
  const { outDir, run: go } = await run("normal", goodSteps);
  await go();
  const { pdf, html } = await render(outDir);
  assert.equal(pdf.subarray(0, 4).toString(), "%PDF");
  for (const part of [/September 25, 2026/, /Enter 30/, /data:image\/png;base64,/]) assert.match(html, part);
  assert.doesNotMatch(html, new RegExp(`Issues found|${EMAIL}|${PASSWORD}`));
});

test("renders a failed run with an Issues found section", { skip }, async () => {
  const { outDir, run: go } = await run("normal", brokenSteps);
  await go();
  const { html } = await render(outDir);
  for (const part of [/Issues found/, /Could not find or use the “Publish” button\./, /Step 3 did not run because an earlier step failed\./]) assert.match(html, part);
});

test("refuses to render when sign-in never completed", { skip }, async () => {
  const { outDir, run: go } = await run("google-only", goodSteps);
  await assert.rejects(go());
  await assert.rejects(render(outDir), /Sign-in did not complete/);
});
