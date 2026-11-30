// Pure helpers shared by run-walkthrough.mjs and render-pdf.mjs.
// No Playwright and no file I/O here, so everything is unit-testable.

export const MODES = { smoke: "Smoke test", guide: "Guide creation" };
export const KINDS = ["local", "test", "staging", "preview", "qa", "demo"]; // production is never a kind
export const ACTIONS = ["goto", "click", "fill", "select", "check", "waitFor", "screenshot"];
// "full": cover page + overview (what it is, when to use it, before you start), then the steps.
// "steps-only": a title line, then straight into sign-in and the steps.
export const LAYOUTS = ["full", "steps-only"];

const NEEDS_TARGET = new Set(["click", "fill", "select", "check", "waitFor"]);
const NEEDS_VALUE = new Set(["fill", "select"]);
const ROLE_WORDS = {
  button: "button", link: "link", textbox: "field", combobox: "dropdown", checkbox: "checkbox",
  switch: "switch", tab: "tab", menuitem: "menu item", option: "option", radio: "option",
  heading: "heading", row: "row", cell: "cell",
};

const NO_OAUTH = "I can't sign in with Google or any other SSO/OAuth provider — use an account that signs in with an email and password.";
export const SIGN_IN_MESSAGES = {
  noEmailForm: `This sign-in page has no email and password option (only Google/SSO), or it is not on an allowed sign-in address. ${NO_OAUTH}`,
  noPasswordStep: `This account did not ask for a password (it may be set up for Google/SSO or email codes only). ${NO_OAUTH}`,
  rejected: "Sign-in failed with that email and password. Check them and try again.",
  neverOpened: "The sign-in button never opened the sign-in page.",
};

export class WalkthroughError extends Error {
  constructor(message) {
    super(message);
    this.name = "WalkthroughError";
  }
}

// Thrown when personal details could not be hidden. No screenshot is taken then.
export class BlurError extends WalkthroughError {
  constructor(cause) {
    super(`Personal details could not be hidden, so no screenshot was taken. ${String(cause).split("\n")[0]}`);
    this.name = "BlurError";
  }
}

const isText = (value) => typeof value === "string" && value.trim() !== "";
const isTextList = (value) => value === undefined || (Array.isArray(value) && value.every(isText));
const isLoopback = (hostname) =>
  hostname === "localhost" || hostname.endsWith(".localhost") || hostname === "127.0.0.1" || hostname === "[::1]";

function originOf(url) {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

// --- config: where a walkthrough may run and how it signs in -------------------------------------

const SIGN_IN_DEFAULTS = {
  path: "/login",
  openButton: "Sign in",
  hosts: [],
  blockedHosts: [],
  emailSelector: 'input[name="email"], input[type="email"]',
  passwordSelector: 'input[name="password"], input[type="password"]',
  continueButton: "^continue( with email)?$",
  submitButton: "^(sign in|log in|continue)$",
};

// "auth.example.com" or "*.example.com". A wildcard over a bare ending such as "*.com" is refused.
const isHostPattern = (host) => isText(host) && /^(\*\.[a-z0-9-]+(\.[a-z0-9-]+)+|[a-z0-9-]+(\.[a-z0-9-]+)*(:\d+)?)$/i.test(host);

function checkRegExp(value, name, problems) {
  try {
    new RegExp(value, "i");
  } catch {
    problems.push(`"signIn.${name}" is not a valid pattern.`);
  }
}

export function validateConfig(config) {
  if (!config || typeof config !== "object") throw new WalkthroughError("The config must be a JSON object.");
  const problems = [];
  const environments = [];
  if (!Array.isArray(config.environments) || config.environments.length === 0) problems.push(`"environments" must be a non-empty list.`);
  (Array.isArray(config.environments) ? config.environments : []).forEach((env, i) => {
    const label = `Environment ${i + 1}`;
    const origin = originOf(env?.baseUrl);
    const modes = env?.modes ?? ["smoke"];
    if (!isText(env?.name)) problems.push(`${label}: "name" is required.`);
    if (!KINDS.includes(env?.kind)) {
      problems.push(`${label}: "kind" must be one of ${KINDS.join(", ")} — walkthroughs never run on production.`);
    }
    if (!Array.isArray(modes) || modes.length === 0 || !modes.every((m) => Object.hasOwn(MODES, m))) problems.push(`${label}: "modes" must list smoke and/or guide.`);
    if (!origin || !/^https?:/.test(origin)) {
      problems.push(`${label}: "baseUrl" is not a valid URL.`);
    } else {
      const url = new URL(origin);
      if (env.kind === "local" && !isLoopback(url.hostname)) problems.push(`${label}: a local environment must be on localhost.`);
      if (url.protocol === "http:" && !isLoopback(url.hostname)) problems.push(`${label}: use https outside localhost.`);
    }
    environments.push({ name: env?.name, baseUrl: origin, kind: env?.kind, modes });
  });

  const raw = config.signIn;
  if (!raw || !["none", "form", "redirect"].includes(raw.type)) problems.push(`"signIn.type" must be none, form or redirect.`);
  const signIn = { ...SIGN_IN_DEFAULTS, ...raw };
  if (!(isText(signIn.path) && signIn.path.startsWith("/"))) problems.push(`"signIn.path" must start with "/".`);
  for (const key of ["hosts", "blockedHosts"]) {
    if (!Array.isArray(signIn[key]) || !signIn[key].every(isHostPattern)) {
      problems.push(`"signIn.${key}" must list host names such as auth.example.com or *.auth.example.com.`);
      signIn[key] = [];
    }
  }
  if (signIn.type === "redirect" && signIn.hosts.length === 0) problems.push(`"signIn.hosts" is required: the only hosts the email and password may be typed into.`);
  for (const key of ["continueButton", "submitButton"]) checkRegExp(signIn[key], key, problems);
  signIn.signInPaths ??= [signIn.path, "/auth/"];
  if (!isTextList(signIn.signInPaths)) problems.push(`"signIn.signInPaths" must be a list of paths.`);
  if (config.workspaceLabel !== undefined && !isText(config.workspaceLabel)) problems.push(`"workspaceLabel" must be text.`);
  if (problems.length) throw new WalkthroughError(`Invalid config:\n- ${problems.join("\n- ")}`);
  return { environments, signIn, workspaceLabel: config.workspaceLabel ?? "Workspace" };
}

const hostMatches = (host, pattern) =>
  pattern.startsWith("*.") ? host.endsWith(pattern.slice(1).toLowerCase()) : host === pattern.toLowerCase();

// Whether the email and password may be typed on this host.
export function isSignInHost(host, signIn, appHost) {
  const name = host.toLowerCase();
  if (signIn.blockedHosts.some((p) => hostMatches(name, p))) return false;
  if (signIn.type === "form") return name === appHost.toLowerCase();
  return signIn.hosts.some((p) => hostMatches(name, p));
}

export function isSignInPath(pathname, signIn) {
  return signIn.signInPaths.some((p) => pathname === p || (p.length > 1 && p.endsWith("/") && pathname.startsWith(p)));
}

export function findEnvironment(mode, baseUrl, config) {
  if (!Object.hasOwn(MODES, mode)) throw new WalkthroughError(`Unknown mode "${mode}". Use "smoke" or "guide".`);
  const origin = originOf(baseUrl);
  if (!origin) throw new WalkthroughError(`Not a valid URL: ${baseUrl}`);
  const allowed = config.environments.filter((env) => env.modes.includes(mode));
  const found = allowed.find((env) => env.baseUrl === origin);
  if (!found) {
    const list = allowed.map((env) => env.baseUrl).join(" or ") || "no configured environment";
    throw new WalkthroughError(`${MODES[mode]} can only run on ${list} — got ${origin}.`);
  }
  return found;
}

// --- plan ----------------------------------------------------------------------------------------

function isTarget(target) {
  if (!target || typeof target !== "object") return false;
  if (isText(target.role) && isText(target.name)) return true;
  return ["label", "text", "placeholder"].some((key) => isText(target[key]));
}

// Personal details blurred in every screenshot. On by default: emails are always found by pattern;
// names (and other text) must be listed, because a name can't be told apart from other words.
export function normalizeBlur(blur, problems = []) {
  if (blur === false) return null;
  if (blur === undefined || blur === null || blur === true) return { emails: true, names: [], selectors: [] };
  if (typeof blur !== "object" || Array.isArray(blur)) {
    problems.push(`"blur" must be false or an object with "emails", "names" and "selectors".`);
    return null;
  }
  if (blur.emails !== undefined && typeof blur.emails !== "boolean") problems.push(`"blur.emails" must be true or false.`);
  for (const key of ["names", "selectors"]) {
    if (!isTextList(blur[key])) problems.push(`"blur.${key}" must be a list of non-empty strings.`);
  }
  return {
    emails: blur.emails !== false,
    names: Array.isArray(blur.names) ? blur.names.filter(isText) : [],
    selectors: Array.isArray(blur.selectors) ? blur.selectors.filter(isText) : [],
  };
}

const NEEDS_WORKSPACE = /\{(workspace|company)\}/;

// `company` and `linear` are the older names of `workspace` and `ticket`.
export function validatePlan(input, config) {
  if (!input || typeof input !== "object") throw new WalkthroughError("The plan must be a JSON object.");
  const plan = { ...input, workspace: input.workspace ?? input.company, ticket: input.ticket ?? input.linear };
  delete plan.company;
  delete plan.linear;
  const problems = [];
  let environment = null;
  try {
    environment = findEnvironment(plan.mode, plan.baseUrl, config);
  } catch (error) {
    problems.push(error.message);
  }
  const layout = plan.layout ?? "full";
  if (!LAYOUTS.includes(layout)) problems.push(`"layout" must be "full" or "steps-only".`);
  for (const key of layout === "steps-only" ? ["title"] : ["title", "purpose", "whenToUse"]) {
    if (!isText(plan[key])) problems.push(`"${key}" is required.`);
  }
  const steps = Array.isArray(plan.steps) ? plan.steps : [];
  if (plan.workspace !== undefined && !isText(plan.workspace)) problems.push(`"workspace" must be text.`);
  if (plan.workspace === undefined && steps.some((s) => NEEDS_WORKSPACE.test(s?.path ?? ""))) {
    problems.push(`"workspace" is required: a step uses {workspace}.`);
  }
  const blur = normalizeBlur(plan.blur, problems);
  for (const key of ["beforeYouStart", "notes", "assumptions"]) {
    if (!isTextList(plan[key])) problems.push(`"${key}" must be a list of sentences.`);
  }
  if (plan.ticket !== undefined && plan.ticket !== null && !(isText(plan.ticket.id) && isText(plan.ticket.title))) {
    problems.push(`"ticket" needs an "id" and a "title".`);
  }
  if (steps.length === 0) problems.push(`"steps" must be a non-empty list.`);
  steps.forEach((step, i) => {
    const n = i + 1;
    if (!ACTIONS.includes(step?.action)) problems.push(`Step ${n}: unknown action "${step?.action}".`);
    if (!isText(step?.caption)) problems.push(`Step ${n}: "caption" is required.`);
    if (!isText(step?.expect)) problems.push(`Step ${n}: "expect" is required.`);
    if (step?.action === "goto" && !(typeof step.path === "string" && step.path.startsWith("/"))) {
      problems.push(`Step ${n}: goto needs a "path" starting with "/".`);
    }
    if (NEEDS_TARGET.has(step?.action) && !isTarget(step.target)) {
      problems.push(`Step ${n}: ${step.action} needs a "target" with role+name, label, text, or placeholder.`);
    }
    if (NEEDS_VALUE.has(step?.action) && typeof step.value !== "string") {
      problems.push(`Step ${n}: ${step.action} needs a string "value".`);
    }
  });
  if (problems.length) throw new WalkthroughError(`Invalid plan:\n- ${problems.join("\n- ")}`);
  return { ...plan, baseUrl: environment.baseUrl, environment, layout, blur };
}

export function resolvePath(path, workspace) {
  return path.replace(/\{(workspace|company)\}/g, () => encodeURIComponent(workspace));
}

// --- blur ----------------------------------------------------------------------------------------

// Runs in the page (passed to evaluate, so it must be self-contained). Lays blur boxes over every
// email, listed name and listed selector, in a layer outside the app's own DOM so the app is untouched.
// Returns how many boxes were drawn. A bad selector throws: nothing may be silently left visible.
export function blurInPage({ emails, names, selectors }) {
  const LAYER = "data-walkthrough-blur";
  document.querySelectorAll(`[${LAYER}]`).forEach((el) => el.remove());
  if (!document.body) return 0;
  const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = [];
  if (emails) parts.push("[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}");
  for (const name of names) parts.push(escape(name.trim()).replace(/\s+/g, "\\s+"));
  const pattern = parts.length ? new RegExp(parts.join("|"), "gi") : null;

  const layer = document.createElement("div");
  layer.setAttribute(LAYER, "");
  layer.style.cssText = "position:absolute;left:0;top:0;width:0;height:0;overflow:visible;z-index:2147483647;pointer-events:none;";
  let count = 0;
  const cover = (rect) => {
    if (!rect || rect.width < 1 || rect.height < 1) return;
    const box = document.createElement("div");
    box.style.cssText =
      `position:absolute;left:${rect.left + window.scrollX - 2}px;top:${rect.top + window.scrollY - 2}px;` +
      `width:${rect.width + 4}px;height:${rect.height + 4}px;border-radius:3px;` +
      "backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);background:rgba(148,163,184,0.25);";
    layer.appendChild(box);
    count += 1;
  };

  if (pattern) {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) => {
        const parent = node.parentElement;
        if (!parent || parent.closest("script,style,noscript,[data-walkthrough-blur]")) return NodeFilter.FILTER_REJECT;
        return node.nodeValue && node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      },
    });
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      pattern.lastIndex = 0;
      for (let match = pattern.exec(node.nodeValue); match; match = pattern.exec(node.nodeValue)) {
        if (!match[0]) {
          pattern.lastIndex += 1;
          continue;
        }
        const range = document.createRange();
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        for (const rect of range.getClientRects()) {
          // Skip text hidden under something else (a list behind an open dialog):
          // a box drawn there would land on top of the dialog instead.
          const top = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
          if (top && !node.parentElement.contains(top) && !top.contains(node.parentElement)) continue;
          cover(rect);
        }
      }
    }
    for (const field of document.querySelectorAll("input, textarea")) {
      pattern.lastIndex = 0;
      if (field.value && pattern.test(field.value)) cover(field.getBoundingClientRect());
    }
  }
  for (const selector of selectors) {
    document.querySelectorAll(selector).forEach((el) => cover(el.getBoundingClientRect()));
  }
  document.documentElement.appendChild(layer);
  return count;
}

export function clearBlurInPage() {
  document.querySelectorAll("[data-walkthrough-blur]").forEach((el) => el.remove());
}

// --- secrets -------------------------------------------------------------------------------------

const realSecrets = (secrets) => secrets.filter((s) => typeof s === "string" && s !== "");

// Walk the raw strings: searching JSON text would miss secrets containing `"` or `\`.
export function containsSecret(value, secrets) {
  const wanted = realSecrets(secrets);
  const strings = [];
  (function walk(v) {
    if (typeof v === "string") strings.push(v);
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
  })(value);
  return strings.some((text) => wanted.some((secret) => text.includes(secret)));
}

// Redacts both the raw and the JSON-escaped form, so it is safe on serialized results.
export function redact(text, secrets) {
  return realSecrets(secrets).reduce((out, secret) => {
    const escaped = JSON.stringify(secret).slice(1, -1);
    return out.split(secret).join("•••").split(escaped).join("•••");
  }, text);
}

// --- words ---------------------------------------------------------------------------------------

export function describeBlockedNavigation(url, origin) {
  return `The page tried to open ${new URL(url).origin}, which is outside ${origin}. The walkthrough stopped there.`;
}

export function expandHome(path, home) {
  if (path === "~") return home;
  return path.startsWith("~/") || path.startsWith("~\\") ? home + path.slice(1) : path;
}

// Which way a target is found. Role is used only with a name, matching isTarget.
export function targetKind(target) {
  if (isText(target.role) && isText(target.name)) return "role";
  if (isText(target.label)) return "label";
  if (isText(target.placeholder)) return "placeholder";
  return "text";
}

export function describeTarget(target) {
  const kind = targetKind(target);
  if (kind === "role") return `the “${target.name}” ${ROLE_WORDS[target.role] || target.role}`;
  if (kind === "label") return `the “${target.label}” field`;
  if (kind === "placeholder") return `the “${target.placeholder}” field`;
  return `the text “${target.text}”`;
}

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

export function describeProblem(step) {
  if (step.action === "goto") return `The page ${step.path} did not open.`;
  if (step.action === "screenshot") return "The page could not be captured.";
  if (step.action === "waitFor") return `${capitalize(describeTarget(step.target))} never appeared.`;
  return `Could not find or use ${describeTarget(step.target)}.`;
}

export function environmentLabel(environment) {
  return `${environment.name} — ${environment.baseUrl}`;
}

export function slugify(text) {
  const slug = String(text).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, "");
  return slug || "walkthrough";
}

export function formatLongDate(date) {
  return date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

const HTML_ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);
}

function signInText(plan, signIn) {
  const url = escapeHtml(plan.baseUrl);
  if (signIn.type === "none") return `<p>Open ${url}. You do not need to sign in.</p>`;
  if (signIn.type === "form") return `<p>Open ${url}${escapeHtml(signIn.path)} and sign in with your email and password.</p>`;
  return `<p>Open ${url}, click <strong>${escapeHtml(signIn.openButton)}</strong>, and sign in with your email and password.</p>`;
}

export function buildGuideHtml({ template, plan, config, results, date, imageSrc }) {
  const stepResults = results.steps || [];
  const byIndex = new Map(stepResults.map((r) => [r.index, r]));
  const image = (rel, alt, status) => {
    const src = rel ? imageSrc(rel) : null;
    if (src) return `<img class="shot" src="${escapeHtml(src)}" alt="${escapeHtml(alt)}">`;
    return status === "failed"
      ? `<p class="noshot">No screenshot — the page could not be captured.</p>`
      : `<p class="noshot">No screenshot — this step did not run.</p>`;
  };
  const list = (items, cls = "") => `<ul${cls}>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;

  const steps = plan.steps
    .map((step, i) => {
      const n = i + 1;
      const result = byIndex.get(n) || {};
      return [
        `<section class="step">`,
        `<h3><span class="num">${n}</span><span>${escapeHtml(step.caption)}</span></h3>`,
        image(result.screenshot, `Step ${n}: ${step.caption}`, result.status),
        `<p class="expect"><strong>What you should see:</strong> ${escapeHtml(step.expect)}</p>`,
        `</section>`,
      ].join("");
    })
    .join("\n");

  const failed = stepResults.filter((r) => r.status === "failed");
  const notRun = stepResults.filter((r) => r.status === "not-run").map((r) => r.index);
  const notRunLine = notRun.length
    ? `<li>Step${notRun.length > 1 ? "s" : ""} ${notRun.join(", ")} did not run because an earlier step failed.</li>`
    : "";
  const issues = failed.length
    ? `<h2>Issues found</h2><ul class="issues">${failed
        .map((r) => `<li><strong>Step ${r.index} — ${escapeHtml(plan.steps[r.index - 1].caption)}:</strong> ${escapeHtml(r.problem)}</li>`)
        .join("")}${notRunLine}</ul>`
    : "";

  const signIn = signInText(plan, config.signIn) +
    (results.login?.screenshot ? image(results.login.screenshot, "Sign-in page") : "");

  const row = (label, value) => `<tr><th>${escapeHtml(label)}</th><td>${escapeHtml(value)}</td></tr>`;
  const cover = [
    `<section class="cover">`,
    `<div class="kicker">${escapeHtml(MODES[plan.mode])}</div>`,
    `<h1>${escapeHtml(plan.title)}</h1>`,
    `<table class="meta">`,
    row("Environment", environmentLabel(plan.environment)),
    plan.workspace ? row(config.workspaceLabel, plan.workspace) : "",
    row("Date", date),
    plan.ticket ? row("Ticket", `${plan.ticket.id} — ${plan.ticket.title}`) : "",
    `</table>`,
    `</section>`,
  ].join("");
  const overview = () => [
    `<h2>What it is</h2><p>${escapeHtml(plan.purpose)}</p>`,
    `<h2>When to use it</h2><p>${escapeHtml(plan.whenToUse)}</p>`,
    `<h2>Before you start</h2>`,
    plan.beforeYouStart?.length ? list(plan.beforeYouStart) : "<p>Nothing extra.</p>",
  ].join("");

  const values = {
    TITLE: escapeHtml(plan.title),
    HEADER: plan.layout === "steps-only" ? `<h1 class="title">${escapeHtml(plan.title)}</h1>` : cover + overview(),
    SIGN_IN: signIn,
    STEPS: steps,
    NOTES: plan.notes?.length ? `<h2>Notes and tips</h2>${list(plan.notes)}` : "",
    // Rules the team assumed and still has to confirm.
    ASSUMPTIONS: plan.assumptions?.length
      ? `<h2>Assumed rules (to confirm)</h2>${list(plan.assumptions, ' class="assumptions"')}`
      : "",
    ISSUES: issues,
  };
  return template.replace(/\{\{([A-Z_]+)\}\}/g, (_, key) => {
    if (!(key in values)) throw new WalkthroughError(`Template placeholder {{${key}}} has no value.`);
    return values[key];
  });
}
