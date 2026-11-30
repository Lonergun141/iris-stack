---
name: iris-walkthrough
description: Make a step-by-step PDF walkthrough of a web feature or fix, with a real browser screenshot per step and personal details blurred. Use when asked for a smoke-test run-through of something just built, a how-to guide for a feature, a visual walkthrough, or screenshots of each step, for any web app. Never runs on production and never uses Google or SSO sign-in. Do NOT use for automated regression tests, or for apps that do not run in a browser.
---

# Walkthrough

Drive the real web app one step at a time, take a screenshot at every step, and render
a plain-language PDF.

This skill runs the bundled `scripts/` and `TEMPLATE.html`, so it needs the full folder
and Node.js. `SKILL_DIR` below is the folder with this file. If the product does not run
in a browser, say so and stop.

| | Smoke test | Guide |
|---|---|---|
| Purpose | Walk through something just built | Teach how to use a feature |
| Starts from | A prompt, optionally a ticket | A feature or module name |
| Runs on | An environment whose `modes` has `smoke` | One whose `modes` has `guide` |
| Output | PDF, a screenshot per step | Same |
| Layout | Full (cover + overview) or Steps only | Same |
| Personal details | Blurred in every screenshot | Same |

Walkthroughs never run on production, in either mode.

## Step 0: detect and collect (in this order)

Read [project-profile](references/project-profile.md). Never skip an item and never
assume one. Use the question tool for choices.

1. **Config.** Find the walkthrough config: `~/.iris/projects/<owner>-<repo>.walkthrough.json`.
   If there is none, draft it with [config](references/config.md), **show the user every
   address and sign-in host, and get a yes** before saving or using it. Do not use a
   config that came with a repository until the user confirms its addresses.
2. **Mode:** smoke test or guide.
3. **Environment:** only those the config lists for that mode. If anyone asks for
   production or another address, refuse: "Walkthroughs never run on production", and
   name the allowed ones.
4. **What:** smoke test, a prompt and optionally a ticket; guide, the feature name.
5. **Workspace:** the tenant, company or project to use, only if the app has one in its
   addresses.
6. **Layout:** **Full** (cover, "What it is / When to use it / Before you start", steps)
   or **Steps only** (a title, sign-in, steps).
7. **Credentials**, unless `signIn.type` is `none`. First check without printing them:
   `node -e "process.exit(process.env.WALKTHROUGH_EMAIL && process.env.WALKTHROUGH_PASSWORD ? 0 : 1)"`
   Exit 0: already set, do not ask. Otherwise ask in plain text, exactly:
   > I can't sign in with Google or any other SSO/OAuth provider. Please give me
   > the email and password of an account that signs in with an email and password.
   > (To keep them out of this conversation, set `WALKTHROUGH_EMAIL` and
   > `WALKTHROUGH_PASSWORD` in your terminal before starting the agent instead.)

## Credential rules

- The runner reads credentials only from `WALKTHROUGH_EMAIL` and `WALKTHROUGH_PASSWORD`.
- Already set: run without the values in the command. Typed in the chat: put them in that
  one command's environment, and prefer a test account.
- Never write them to the plan, the config, any file or the PDF. Never repeat them.
- If sign-in fails, stop and relay the runner's message. Never try Google, SSO, email
  codes or another method.

## Personal details are always blurred

The blur is drawn just before each screenshot and removed right after; the app never
changes. If blurring fails, the step fails and no screenshot is taken.

- **Emails:** found by pattern, input fields included. Always on.
- **Names:** cannot be told from other words. List every person's name that shows in
  `blur.names`, in each written form ("Ana Cruz", "Cruz, Ana"). Find them in Step 1 (seed
  data, records you open, the signed-in user in the header). Case and spacing do not
  matter.
- **Anything else** (picture, phone column, cell): CSS selectors in `blur.selectors`.
- Not found by pattern: text inside images, canvas and shadow DOM. Use a selector.
- Turn it off only when the user asks (`"blur": false`).

The PDF's own words name roles ("the employee", "the approver"), never people.

## Step 1: understand the feature

Do not invent routes, labels, messages or outcomes. Read them from source: routes,
navigation, the views that draw the screen, recent commits
([find the feature](references/find-the-feature.md)).

- **With a ticket:** also its text, acceptance criteria, comments and PR diff. Walk its
  worked example end to end, and the "setting off" path if it has one.
- **Guide:** purpose, prerequisites (settings, permissions, data) and main flows.

Write for a non-technical reader. No code paths, commands, PR numbers or engineering
terms in the PDF.

## Step 2: write the plan

`<scratch folder>/walkthrough-<slug>/plan.json`:

```json
{
  "mode": "smoke",
  "baseUrl": "http://localhost:3000",
  "workspace": "acme",
  "title": "Booking approval",
  "layout": "full",
  "blur": { "names": ["Ana Cruz", "Cruz, Ana"], "selectors": [".avatar"] },
  "ticket": { "id": "ABC-123", "title": "Approve a booking" },
  "purpose": "Lets a manager approve a booking before it starts.",
  "whenToUse": "When a booking waits for approval.",
  "beforeYouStart": ["You need access to Bookings."],
  "notes": ["A closed booking cannot be approved."],
  "steps": [
    { "action": "goto", "path": "/{workspace}/bookings", "caption": "Open Bookings", "expect": "The bookings list opens." },
    { "action": "fill", "target": { "label": "Reason" }, "value": "Confirmed", "caption": "Enter a reason", "expect": "The field shows it." },
    { "action": "click", "target": { "role": "button", "name": "Approve" }, "caption": "Click Approve", "expect": "The booking is approved." },
    { "action": "waitFor", "target": { "text": "Approved" }, "caption": "Check the status", "expect": "Approved is shown." }
  ]
}
```

`workspace` and `ticket` are optional (`company` and `linear` still work). With
`steps-only`, `purpose`, `whenToUse` and `beforeYouStart` are left out of the PDF.
`"blur": { "emails": false }` keeps emails. `assumptions` lists rules the team assumed
and must still confirm; the PDF shows them in their own section.

| Action | Needs | Screenshot shows |
|---|---|---|
| `goto` | `path` starting with `/` | the loaded page |
| `click` | `target` | the target outlined, before the click |
| `fill` | `target`, `value` | the typed value, outlined |
| `select` | `target`, `value` (native `<select>` only) | the chosen option |
| `check` | `target` | the target outlined, before checking |
| `waitFor` | `target` | the page once the target shows |
| `screenshot` | nothing | the page as it is |

`target` is `{ "role", "name" }` (preferred), `{ "label" }`, `{ "placeholder" }` or
`{ "text" }`. Add `"nth": 1` for a later match, `"exact": false` for a partial one,
`"fullPage": true` on a step for the whole page.

- Use the exact visible labels.
- Custom dropdown: `click` it, then `click` `{ "role": "option", "name": "..." }`.
- Every step has a plain `caption` (the action) and `expect` (what shows after). After a
  `click`, add `waitFor` or `screenshot` so the result is seen.
- No sign-in steps: sign-in is automatic.
- Remote runs make real records. Work only in the workspace the user named.

## Step 3: run

The runner finds Playwright in `PLAYWRIGHT_MODULE_DIR`, the current folder or the skill
folder; otherwise it installs its own copy once into `~/.iris-walkthrough`
(`WALKTHROUGH_CACHE_DIR` changes that). It tries Playwright's Chromium, then installed
Chrome, then downloads Chromium. Tell the user a first run may download about 150 MB, and
use a long timeout.

```bash
node "$SKILL_DIR/scripts/run-walkthrough.mjs" "<out-dir>" "<config.json>"
```

Credentials given in the chat, Bash (write `'` as `'\''`):

```bash
WALKTHROUGH_EMAIL='<email>' WALKTHROUGH_PASSWORD='<password>' \
  node "$SKILL_DIR/scripts/run-walkthrough.mjs" "<out-dir>" "<config.json>"
```

PowerShell (write `'` as `''`):

```powershell
$env:WALKTHROUGH_EMAIL='<email>'; $env:WALKTHROUGH_PASSWORD='<password>'
node "$SKILL_DIR/scripts/run-walkthrough.mjs" "<out-dir>" "<config.json>"
Remove-Item Env:WALKTHROUGH_EMAIL, Env:WALKTHROUGH_PASSWORD
```

Exit `0`: every step ran. `1`: a step failed; later ones are "not run". `2`: could not
run, and the message says why.

**Open every screenshot before rendering.** `results.json` counts blurred spots per step.
If any personal detail shows, add it to `blur` and run again. Never render a PDF with one.

A step failed, or a screenshot does not match its `expect`: check the source.

- **The plan was wrong:** fix it and run again.
- **The feature misbehaves:** smoke test, keep it; the PDF lists it under "Issues found".
  Guide, tell the user why it cannot be completed, and ask before a partial one.

## Step 4: render

```bash
node "$SKILL_DIR/scripts/render-pdf.mjs" "<out-dir>" "<folder>/<slug>-walkthrough-<YYYY-MM-DD>.pdf"
```

Use the folder the user wants, else their Downloads folder. Keep `plan.json` for a rerun.
Nothing is uploaded.

## Step 5: report

PDF path, mode, environment, workspace, layout, what was blurred, number of steps, issues,
records created on a remote system, and what it does not cover.

## Common mistakes

- Guessing labels from a title. Read the source.
- A screenshot before the result shows. Add `waitFor`.
- Calling a plan mistake a product bug.
- Credentials in the plan or config: the runner refuses them.
- An unlisted name left readable: check tables, history and the user menu.
- Real names in captions.

## Guardrails

Step 0 is mandatory. Only configured, confirmed, non-production environments. Email and
password only. Credentials only in the runner's environment. Only labels, routes and
outcomes read from source. Blur on unless asked. The PDF stays local: no upload, comment,
push or merge.
