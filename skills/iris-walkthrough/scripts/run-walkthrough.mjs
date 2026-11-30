#!/usr/bin/env node
// Drive a web app through <out-dir>/plan.json and screenshot every step.
// Usage: node run-walkthrough.mjs <out-dir> <config.json>
// Credentials come only from WALKTHROUGH_EMAIL / WALKTHROUGH_PASSWORD and are never written to disk.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { isMainModule, launchBrowser, loadPlaywright } from "./load-playwright.mjs";
import {
  BlurError, SIGN_IN_MESSAGES, WalkthroughError, blurInPage, clearBlurInPage, containsSecret, describeBlockedNavigation,
  describeProblem, expandHome, isSignInHost, isSignInPath, redact, resolvePath, targetKind, validateConfig, validatePlan,
} from "./lib.mjs";

const DEFAULT_TIMEOUTS = { login: 60_000, step: 15_000, settle: 5_000 };
const HIGHLIGHT = "3px solid #1d4ed8";

// Every screenshot goes through here: personal details are blurred just before the capture, in every
// frame, and the blur is removed right after. When blurring fails there is no screenshot.
async function capture(page, options, blur) {
  let blurred = 0;
  try {
    if (blur) {
      for (const frame of page.frames()) {
        try {
          blurred += await frame.evaluate(blurInPage, blur);
        } catch (error) {
          if (!frame.isDetached()) throw new BlurError(error.message);
        }
      }
    }
    await page.screenshot(options);
  } finally {
    if (blur) for (const frame of page.frames()) await frame.evaluate(clearBlurInPage).catch(() => {});
  }
  return blurred;
}

export async function runWalkthrough({ plan, config, outDir, email, password, chromium, timeouts = {}, prepareContext }) {
  const t = { ...DEFAULT_TIMEOUTS, ...timeouts };
  const validConfig = validateConfig(config);
  const { signIn: signInConfig } = validConfig;
  const needsSignIn = signInConfig.type !== "none";
  if (needsSignIn && (!email || !password)) {
    throw new WalkthroughError("Set WALKTHROUGH_EMAIL and WALKTHROUGH_PASSWORD to the email and password of the account to sign in with.");
  }
  if (containsSecret([plan, config], [email, password])) {
    throw new WalkthroughError("The plan or config contains the sign-in email or password. Remove it — credentials are only passed as environment variables.");
  }
  const valid = validatePlan(plan, validConfig);
  mkdirSync(join(outDir, "shots"), { recursive: true });
  writeFileSync(join(outDir, "config.json"), JSON.stringify(config, null, 2)); // render-pdf.mjs reads it

  const results = { startedAt: new Date().toISOString(), login: null, steps: [] };
  const browser = await launchBrowser(chromium);
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    if (prepareContext) await prepareContext(context);
    const page = await context.newPage();
    results.login = needsSignIn
      ? await signIn({ page, origin: valid.baseUrl, config: signInConfig, email, password, outDir, t, blur: valid.blur })
      : { status: "not-needed" };

    // From here on, no page may leave the chosen environment (e.g. a link to production).
    let blocked = null;
    await context.route("**/*", (route) => {
      const request = route.request();
      let mainFrame = true;
      try {
        mainFrame = !request.frame().parentFrame();
      } catch {
        // Popup navigations have no frame yet; treat them as top-level.
      }
      if (request.isNavigationRequest() && mainFrame && new URL(request.url()).origin !== valid.baseUrl) {
        blocked = blocked || request.url();
        return route.abort("blockedbyclient");
      }
      return route.fallback();
    });

    let failed = false;
    for (const [i, step] of valid.steps.entries()) {
      const index = i + 1;
      if (failed) {
        results.steps.push({ index, status: "not-run" });
        continue;
      }
      const screenshot = `shots/${String(index).padStart(2, "0")}.png`;
      try {
        const blurred = await runStep(page, step, valid, join(outDir, screenshot), t);
        if (blocked) throw new Error(`Blocked navigation to ${blocked}`);
        results.steps.push({ index, status: "passed", screenshot, ...(valid.blur ? { blurred } : {}) });
      } catch (error) {
        failed = true;
        // Record the screenshot only if it was actually written (the page may have closed).
        const captured = await capture(page, { path: join(outDir, screenshot) }, valid.blur).then(() => true, () => false);
        let problem = describeProblem(step);
        if (blocked) problem = describeBlockedNavigation(blocked, valid.baseUrl);
        else if (error instanceof BlurError) problem = error.message;
        results.steps.push({ index, status: "failed", ...(captured ? { screenshot } : {}), problem, error: String(error.message).split("\n")[0] });
      }
    }
  } finally {
    await browser.close();
    results.finishedAt = new Date().toISOString();
    writeFileSync(join(outDir, "results.json"), redact(JSON.stringify(results, null, 2), [email, password]));
  }
  return results;
}

const visible = (locator, timeout) => locator.waitFor({ state: "visible", timeout }).then(() => true, () => false);
const settle = (page, t) => page.waitForLoadState("networkidle", { timeout: t.settle }).catch(() => {});

async function signIn({ page, origin, config, email, password, outDir, t, blur }) {
  const appHost = new URL(origin).host;
  const here = () => new URL(page.url());
  const onAllowedHost = () => isSignInHost(here().host, config, appHost);
  const button = (name) => page.getByRole("button", { name }).first();
  await page.goto(origin + config.path, { waitUntil: "domcontentloaded", timeout: t.login });

  if (config.type === "redirect") {
    // The button may do nothing before the page is ready, so retry until the browser leaves the app.
    const deadline = Date.now() + t.login;
    while (here().host === appHost) {
      if (Date.now() > deadline) throw new WalkthroughError(SIGN_IN_MESSAGES.neverOpened);
      await button(config.openButton).click({ timeout: 5_000 }).catch(() => {});
      await page.waitForURL((url) => url.host !== appHost, { timeout: 5_000, waitUntil: "commit" }).catch(() => {});
    }
  }

  // Credentials are only ever typed on an allowed host, never on Google or another SSO provider.
  const emailInput = page.locator(config.emailSelector).first();
  if (!(await visible(emailInput, t.step)) || !onAllowedHost()) throw new WalkthroughError(SIGN_IN_MESSAGES.noEmailForm);
  const screenshot = "shots/00-sign-in.png";
  await capture(page, { path: join(outDir, screenshot), mask: [emailInput] }, blur);

  await emailInput.fill(email);
  const passwordInput = page.locator(config.passwordSelector).first();
  if (!(await passwordInput.isVisible())) {
    await button(new RegExp(config.continueButton, "i")).click({ timeout: t.step }).catch(() => {});
  }
  if (!(await visible(passwordInput, t.step)) || !onAllowedHost()) throw new WalkthroughError(SIGN_IN_MESSAGES.noPasswordStep);
  await passwordInput.fill(password);
  if (!onAllowedHost()) throw new WalkthroughError(SIGN_IN_MESSAGES.noPasswordStep);
  await button(new RegExp(config.submitButton, "i")).click({ timeout: t.step });

  const signedIn = config.successSelector
    ? visible(page.locator(config.successSelector).first(), t.login)
    : page
        .waitForURL((url) => url.host === appHost && !isSignInPath(url.pathname, config), { timeout: t.login })
        .then(() => true, () => false);
  if (!(await signedIn) || here().host !== appHost) throw new WalkthroughError(SIGN_IN_MESSAGES.rejected);
  await settle(page, t);
  return { status: "passed", screenshot };
}

function locate(page, target) {
  const exact = target.exact ?? true;
  const kind = targetKind(target);
  let locator;
  if (kind === "role") locator = page.getByRole(target.role, { name: target.name, exact });
  else if (kind === "label") locator = page.getByLabel(target.label, { exact });
  else if (kind === "placeholder") locator = page.getByPlaceholder(target.placeholder, { exact });
  else locator = page.getByText(target.text, { exact: target.exact ?? false });
  return locator.nth(target.nth ?? 0);
}

function highlight(locator, on) {
  return locator
    .evaluate((el, [on, style]) => {
      el.style.outline = on ? style : "";
      el.style.outlineOffset = on ? "2px" : "";
    }, [on, HIGHLIGHT])
    .catch(() => {});
}

async function runStep(page, step, plan, shotPath, t) {
  const shoot = () => capture(page, { path: shotPath, fullPage: Boolean(step.fullPage) }, plan.blur);
  if (step.action === "goto") {
    const response = await page.goto(plan.baseUrl + resolvePath(step.path, plan.workspace), { waitUntil: "domcontentloaded", timeout: t.step });
    if (response && response.status() >= 400) throw new Error(`HTTP ${response.status()}`);
    await settle(page, t);
    return shoot();
  }
  if (step.action === "screenshot") {
    await settle(page, t);
    return shoot();
  }
  const target = locate(page, step.target);
  await target.waitFor({ state: "visible", timeout: t.step });
  if (step.action === "waitFor") return shoot();
  if (step.action === "fill") await target.fill(step.value, { timeout: t.step });
  if (step.action === "select") await target.selectOption(step.value, { timeout: t.step });
  await highlight(target, true);
  const blurred = await shoot();
  await highlight(target, false);
  if (step.action === "click") await target.click({ timeout: t.step });
  if (step.action === "check") await target.check({ timeout: t.step });
  await settle(page, t);
  return blurred;
}

if (isMainModule(import.meta.url)) {
  const [outDir, rawConfigPath] = process.argv.slice(2);
  const secrets = [process.env.WALKTHROUGH_EMAIL, process.env.WALKTHROUGH_PASSWORD];
  if (!outDir || !rawConfigPath) {
    console.error("usage: run-walkthrough.mjs <out-dir> <config.json>   (reads <out-dir>/plan.json)");
    process.exit(2);
  }
  try {
    const plan = JSON.parse(readFileSync(join(outDir, "plan.json"), "utf8"));
    const config = JSON.parse(readFileSync(expandHome(rawConfigPath, homedir()), "utf8"));
    const results = await runWalkthrough({
      plan, config, outDir, email: secrets[0], password: secrets[1], chromium: loadPlaywright().chromium,
    });
    const failed = results.steps.find((s) => s.status === "failed");
    console.log(failed ? `Step ${failed.index} failed: ${failed.problem}` : `All ${results.steps.length} steps ran.`);
    process.exit(failed ? 1 : 0);
  } catch (error) {
    console.error(redact(error instanceof WalkthroughError ? error.message : String(error.stack), secrets));
    process.exit(2);
  }
}
