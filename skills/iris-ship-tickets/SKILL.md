---
name: iris-ship-tickets
description: Take one or more pasted ticket links or ids from any tracker and ship them end to end - reproduce, build test-first, verify in the running product, one pull request per ticket, proof and QA steps on the ticket. Use when the user pastes tickets or issues and asks to fix, build, work through or ship them. Merges only when the user has allowed it. Do NOT use for a change with no ticket, or for one step alone (call that skill directly).
---

# Ship tickets

Each ticket becomes one PR, in the order given. Each PR starts from the base branch
unless the ticket depends on an earlier one in the batch.

Only one ticket builds per repository at a time (one checkout). Meanwhile the next one
is researched read-only, and the previous one's PR text is written. Without subagents,
do the same steps yourself, in order.

## Who does what

| Work | Who |
|---|---|
| Triage, planning, review, product checks, decisions | You, on the strongest model |
| Building one ticket: test, code, local checks, commit | A helper on the strongest model, with a [brief](references/brief.md) |
| Researching the next ticket (read-only) | A background helper on the strongest model |
| Broad code searches | A search helper, given one question |
| PR text, PR creation, QA text | A writer on a cheaper model. It writes; it changes no code |

Never give coding, review or verification to the cheaper model. Run product checks
yourself: helpers may lack the tools.

## Step 0: detect and check

Read [project-profile](references/project-profile.md) for every repository involved:
tracker and status names, code host, base branch, checks and what CI runs, worktree
rule, commit identity, test accounts, and permissions (post to tickets, create tickets,
merge). Then load what matches: [linear](references/linear.md) and the files in
`references/stacks/`. Prefer a project's own skill for a step when it has one.

Stop and say what is missing when:

- you cannot drive the product (browser, device or simulator, HTTP client, command
  line: whatever a user of this product uses);
- you cannot read the tickets and the user has not pasted them.

If you can read but not write to the tracker, print every update for the user.

**Outward actions** (push, open a PR, post, change status, create, merge) need the
user's word or their own `~/.iris/` file. Asking to "ship" these tickets covers pushing
branches and opening PRs. It does not cover merging. Ask once, up front, for the rest.

## Step 1: read and sort

Read each ticket, its comments, its images, and any request it links to. An original
request outranks a later summary of it. Decide:

- **Type:** bug (should work, does not), feature (new), change (adjust).
- **Repository and area.** One search, then ask.
- **Open questions.** A product decision (what the rule should be, not how to code it)
  stops that ticket. Report the options and wait. Do not pick one.

Print a table (ticket, type, repository, area, base, order) and continue, unless
something is unclear.

## Step 2: reproduce every bug before any code (you)

On the ticket's base branch, in the running product:

1. **Data.** The ticket gives data: recreate exactly that. It gives none, or the screen
   is empty: the smallest set that reaches the bug. Create through the product first;
   otherwise the project's own services, factories or seeds. Never raw writes. Local or
   test systems only, allowed accounts only. Ask before a seed that touches every user.
   Keep a `REPRO DATA` list of all you created: type, id, owner, key values.
2. **Steps.** Follow the ticket. Capture the wrong result, exact error, logs, and the
   failing request.
3. **Decide.**
   - Reproduced: this is the proof; it goes into the brief.
   - Not reproduced after following it exactly: record what you tried, with data and
     capture, on the ticket. Stop that ticket. No code for a bug you could not see.
   - Already fixed on the base: prove it, say so on the ticket, skip it.
   - Cannot be faked here (real email, device, payment, production data): get as close
     as you can, fake the failing response at the network if that shows it, and flag it.

How to start, sign in and capture: [verify](references/verify.md).

## Step 3: plan the branches

- **Base:** the branch the project's rules give this kind of ticket (default branch
  unless they say otherwise), fetched just before starting.
- **Stack only for a real dependency:** it needs the earlier ticket's code, both edit the
  same lines, or both add a migration to one chain.
- **Name:** the project's convention; else `fix/<id>-<slug>` or `feat/<id>-<slug>`.
- **Checkout:** plain branches in the project's checkout, unless its rules or the user
  want worktrees. Never two builders in one checkout. Start the next build only when the
  last passed Step 6, or the user skipped it.
- **Uncommitted work that is not yours stays untouched.** No stash, no discard, no
  commit. Stage named files only, never "all", and read the status before committing.

## Step 4: research the next ticket (read-only helper)

While one builds. It reads by ref (`git show <base>:<path>`, `git grep <pattern>
<base>`) and touches nothing: no checkout, stash, add, commit, edit, container or test
run. It gets the ticket, comments, capture notes and reproduction. It reports: root
cause with file and line, files to change, exact test cases (names, setup values,
expected results), migrations, risks, product questions. A product question stops the
ticket before it builds. Paste the report into the brief. Skip for the last ticket.

## Step 5: build (helper)

Write the [brief](references/brief.md). It is the helper's only context.

| Type | Skills, in order |
|---|---|
| bug | Search the project's past causes, if it records them; iris-tdd; iris-build-backend and/or iris-build-frontend |
| feature | A short plan (or the project's porting skill for a legacy screen); iris-tdd; iris-build-* |
| change | iris-tdd where behaviour changes; iris-build-* |

- A bug's first failing test uses the reproduction's own values.
- **One saved end-to-end test per ticket, always**: [e2e](references/e2e.md).
- Run the changed and added tests, plus lint and types on changed files. Run the full
  gate only where the project requires it before a merge, or the user asks. If CI runs
  it, say so. **If CI runs nothing, say nothing else will catch a break.**
- Run the project's guards (boundaries, generated-file checks) on the final commit.
  Never add an allowlist line to pass.
- New failures only count. Prove "also fails on the base".
- Commit on the branch with the project's identity and trailer. No push, no PR.

## Step 6: review and verify (you)

1. **Review** with [review](references/review.md). Anything wrong goes back to the same
   helper, with the exact problem.
2. **Guards:** confirm they passed on the branch head. Run them again after any later
   commit. Run the project's verification skills for the files that changed.
3. **Check the product** with [verify](references/verify.md): same steps, same data,
   before and after, evidence at every step.
4. **Run the end-to-end test yourself.** Send it back if it needs local data or real
   sign-in, or would pass without the fix.
5. **Post proof** if allowed: "Fixed: verified step by step", one line per step with its
   evidence, then the result and what it was before. Otherwise print it.

A failure returns to the helper, and Step 6 repeats. The next build in that repository
waits.

## Step 7: PR and QA text (writer, background)

Start the writer with [pr-and-qa](references/pr-and-qa.md) and begin the next build at
once. The writer works from refs and text: it does not touch the working tree.

## Step 8: hand off

- Check the writer's last line. Fix a failed push or PR yourself.
- Attach the PR to the ticket. Move status with the work, by the project's names: in
  progress when building, in review when the PR opens, the project's next state when
  merged, back to ready when paused. Unknown name: ask. Never change the assignee.
- Read every review comment, summaries included, and handle them as iris-ready-pr does:
  fix, reply, resolve; or explain and leave open.

**A reviewer bot that is limited or skips:** do not re-request. Wait read-only, and stop
waiting once it says it cannot review. Going on without it is the user's policy, not
yours. If they allow it, all gates below must pass, and the PR says it was not reviewed.

**Before any merge, on the current head, with the base fetched in the same step:**

- [ ] The user allowed merging these.
- [ ] Guards pass. Edges the PR adds are fixed on the branch. A failure inherited from
      the base: if someone's fix is open, prove this branch adds nothing and note that
      PR; else fix it here or in a small PR first, and say so.
- [ ] Changed tests, end-to-end test and product check pass.
- [ ] No conflicts; migrations form one chain with the fetched base.
- [ ] Valid review comments are handled.
- [ ] Generated files the project tracks are rebuilt. A slow one: once per batch, after
      the last PR that needs it, announced early.

Without permission, stop at "ready to merge".

## Stop points

A product decision; a bug you cannot reproduce; already fixed; new failures you cannot
fix; a missing tool. A stopped ticket blocks only tickets based on it: ask whether those
continue from the base or wait.

## Final report

One table: ticket, type, PR, base, product check (pass, fail, or skipped and why), QA
text, status. Then what you did not check, every stop point, the merge order ("any" or
the required one), and the `REPRO DATA` left behind.
