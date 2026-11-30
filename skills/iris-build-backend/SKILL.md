---
name: iris-build-backend
description: Build and change backend services in any language or framework - APIs, business logic, data access, authentication and permissions, background jobs, webhooks, integrations, schema migrations. Use when asked to build a service or API, add or change an endpoint, fix a server bug, refactor or split a service, move logic, change a query, or design for concurrency or scale. Applies best practice for architecture, API design, data, security and reliability, with hard rules and a diff checker that keep services small, layered, secure and maintainable. Do NOT use for interface-only work (use iris-build-frontend) or to explain code without changing it.
---

# Build backend

## Step 0: detect the stack

Read [project-profile](references/project-profile.md), then find: language and
framework, backend root, delivery layer, data layer, test, lint and schema-drift
commands, how data is owned (tenant, organization, user), base branch, and what CI
really runs. If two answers fit, ask.

Then load what matches:

| When the change touches | Read |
|---|---|
| Your stack, if `references/stacks/` has it | that one file |
| An endpoint, RPC, webhook, event or public shape | [api](references/api.md) |
| A schema, query, transaction, migration or cache | [data](references/data.md) |
| Sign-in, permissions, owned data, files, secrets, outside input | [security](references/security.md) |
| Another system, a job, configuration, speed | [reliability](references/reliability.md) |
| A status, approval, lifecycle or workflow | [state-machines](references/state-machines.md) |
| Something developers call, run or set up | [dx](references/dx.md) |
| Something AI agents call, or agent instructions and tooling | [ax](references/ax.md) |
| Where code goes | [structure](references/structure.md) |
| Code a second feature, module or service will use | [shared-code](references/shared-code.md) |
| Moving or splitting anything | [move-safety](references/move-safety.md) |

**No file for your stack?** Work out its form of rules 3 to 10 before coding: how it
scopes a query, declares permission, opens a transaction, acts after commit, locks,
preloads, stores exact money, and detects schema drift. Take it from the project's
code first, then the official documentation for the installed version. Offer to
record it in the profile.

Server code inside a frontend repository (route handlers, server actions) follows
this skill.

## The ten rules

These are hard rules, not preferences. The checker enforces rules 1 and 2 on any
stack, and more where `scripts/stack_<name>.py` exists for it. Enforce the rest
yourself. Break one only when the user explicitly approves it in this
conversation, or a written project rule replaces it. Deadline pressure, "the
surrounding code already does it" and "it's only a few lines" are not approval.

1. **Oversized files do not grow.** A file over 900 lines ends the change with the
   same or fewer. Extract the code you are touching first, then change it there. A
   new file stays under 600 lines, and no file crosses 900. Squeezing does not
   count: never join lines, delete logs or comments, or shorten a message a person
   reads. The project's own limits replace these numbers.
2. **No new vague buckets.** Do not create a `utils`, `helpers`, `shared`,
   `common`, `misc` or `manager` module or folder. Name a module after the
   capability it owns. A bucket the project already has may hold plumbing, never
   business rules.
3. **The delivery layer does not write.** A route, controller, resolver, handler or
   view parses input, checks permission, calls one service or command, and maps the
   result. No writes to storage there.
4. **No hidden dependency cycles.** Do not dodge a cycle with an import inside a
   function, a lazy lookup or a service locator. Fix the direction, or call the
   owner's public interface. If the project requires lazy imports between certain
   modules, follow it and mark the line with the reason.
5. **No swallowed errors.** Catch the specific error. A catch-all must rethrow or
   log with the stack trace.
6. **Money is exact.** Use a decimal type or integer minor units for an amount,
   rate, tax, fee, total or balance, in code and in storage. Never binary floating
   point. Round with a named mode at one documented point.
7. **Owned data is scoped to its owner.** Every query on data that belongs to a
   tenant, organization or user filters by the owner proven by the session or the
   permission check. Never look up by id alone, and never trust an owner id from
   the request body. If nothing in the project is owned, say so in the report.
8. **Every endpoint declares who may call it.** Use the project's permission
   mechanism, or mark the endpoint public on purpose. Test that a caller without
   permission is refused.
9. **One command owns each write transaction.** The transaction belongs to the
   command or service, not the endpoint. Protect read-then-write with a lock, a
   version check or a constraint. Email, HTTP calls, job dispatch and notices
   happen after commit (hook or outbox).
10. **No N+1 queries.** A loop over records that reads a relation needs a join, a
    batch or a preload. A new or changed list endpoint gets a query-count test, or
    the closest the stack offers.

Changed behaviour without a changed or new test is unfinished work.

## Baseline for every change

Answer each in one line in the report: what you did, or why it does not apply. Scale
the work to the risk: a wording fix needs one line for all of them. If the project has
its own feature checklist, answer that one and add only what it lacks.

1. **Input:** validated and bounded at the edge, limits equal to storage, business
   rules in the service so every way in gets them.
2. **Access:** caller, action, record and field checked on every way in; nothing
   hidden leaks through totals, exports or errors.
3. **Truth:** constraints in storage; races handled; a retry does no harm.
4. **Failure:** timeouts on every outside call, safe retries, clear errors, nothing
   half-done that nobody can see.
5. **Compatibility:** old clients, queued messages and the previous release still work.
6. **Migration:** additive first, safe on live data, with a way back.
7. **Privacy:** no secrets or personal data in logs, errors or tests; least returned.
8. **Trace:** a record of who changed what where people will ask; logs and measures
   that show success and failure.
9. **Speed:** bounded reads, right indexes, query count known.
10. **Papers:** API docs, user docs and settings changed with the behaviour.
11. **Experience:** for the person (UX), clear messages, quick answers, no lost work; for
    the developer (DX), easy to call right and hard to call wrong; for an agent (AX), strict
    input, small output, errors it can act on, safe to repeat.

## Before writing code

Stop at the first step that answers. Understand the problem and read the real flow
first: the smallest change in the wrong place is a second bug.

1. **Must it exist?** Build what is asked and needed now. No options, layers, settings
   or hooks for a need nobody has (YAGNI).
2. **Does the project have it?** Reuse it, or extend it when that fits every caller.
3. **Does the language, platform or framework do it?**
4. **Does an installed dependency do it?** A new one needs a reason and a yes.
5. **Else** the simplest code that is correct and safe (KISS).

Simple never means skipping validation, permission, error handling, data safety,
accessibility or tests. Deleting code is a good change. Leave a short note where you chose
a simple limit on purpose, and when it stops being enough.

## Step 1: read before designing

- Read the project's instructions and commands.
- Find the existing source of truth: search the model, function and route names.
  Reuse it. Never create a second one.
- Search every caller of each function you will change. Fix the shared function
  once, not one caller.

## Step 2: name the owner

Write one line: `Owner: <module>/<feature> - <its one reason to change>`. If two
placements are plausible and the choice changes a public contract (routes, job
names, cross-module imports), show both with their dependency effects and ask.

## Step 3: scope to one slice

One cohesive capability per run. For a multi-module request: inventory without
editing, group files by owner, rank by value and risk, propose independently
testable slices, build only the first approved one, and list the rest as backlog.
No unrelated cleanup beyond what rule 1 forces.

## Step 4: place the code

Start with the smallest shape: one service file and its test, in the capability's
own folder. Add a delivery, contract, job, write, read, policy, integration or
public file only when it has work today. Add no layer (base class, repository,
factory, dependency container) that the framework or project does not already use.
Roles and shapes are in [structure](references/structure.md).

Extracting from an oversized file:

1. Move the functions you are changing, with their private helpers, to the
   capability's module.
2. Update every importer and every test patch or mock target.
3. Delete the old definition. No re-export unless code outside the repository
   imports it.
4. Now make your change in the new home.

Moving routes, jobs or models: follow [move-safety](references/move-safety.md) first.

## Step 5: write the code

```text
endpoint approve(request, owner_id, record_id):
    require_permission(request, owner_id, "approve_records")
    return commands.approve(owner_id=owner_id, record_id=record_id, actor=request.user.id)

command approve(owner_id, record_id, actor):
    in transaction:
        record = find(owner=owner_id, id=record_id) with lock
        policies.require_approvable(record, actor)
        record.status = APPROVED; record.approved_by = actor; save only those fields
        after commit: enqueue notify_approved(record_id)
```

Use named arguments and explicit types where the language has them. Jobs receive
ids, never loaded records. Use the project's own helpers for permission, errors
and pagination.

## Step 6: verify (do not skip)

Run in order and paste the real output into your report:

1. `python <this skill's folder>/scripts/check_diff.py --repo <root>` must print
   `PASS`. Add `--base <ref>` for the PR's base. Add `--dir <backend root>` whenever
   the repository holds more than the backend, or interface files get checked by
   backend rules. Fix every FAIL. Answer every WARN in one line.
2. The narrow tests for the capability, in the project's test environment.
3. The project's linter on the changed files.
4. The schema-drift check, if models or schema changed.
5. If you moved files: the project's architecture checks. When a check already
   fails on the base, compare offender lists; only new offenders are yours.

Before calling a failure pre-existing, run the same test on a clean copy of the
base (an archive, a clone, or a worktree if the project allows one). Never stash to
check. Never run two test processes against one test database. Never write "tests
pass" without the output. If CI runs no tests for this code, say that these local
checks are the only gate.

Without Python, or with only this file installed, apply rules 1 to 6 by reading
your own diff, and say the script did not run.

## Step 7: report

1. Owner line.
2. Files added or changed, and why each new file exists now.
3. Every file over the size limit you touched: lines before and after.
4. Contract changes: routes, schemas, public functions, job names.
5. Transaction, locking, after-commit and migration decisions.
6. Checker output and the tests run, with results.
7. The baseline answers.
8. Slices deferred to the backlog.

## Examples

**"Add a reject action for bookings."** Approve lives in a 2,400-line route file.
Extract the approval functions you touch into the bookings capability, add reject
beside them with a lock and an after-commit notice, and point both routes at it.
Test that reject works, a user without permission is refused, and another tenant's
booking is not found. Report the file's lines before and after.

**"The invoice total is wrong."** Search every caller of the total function, write
a failing test with exact decimal inputs, then fix the shared function. Round once.

**"Clean up the import module."** It is 4,500 lines. Inventory it, propose three to
five slices with risks, and stop for approval. Build only the first.

## Troubleshooting

- **`oversized-grew`, `crossed-oversized`, `new-file-size`**: extract per Step 4
  until the net change is zero or less. If extraction is unsafe (no tests, and
  characterization tests are impractical), stop and ask.
- **`vague-bucket`**: rename it after its capability. Pass `--allow-bucket <name>`
  only for a name the project accepts in writing.
- **`ERROR no base ref found`**: fetch, or pass `--base`.
- **A test fails in code you did not touch**: prove it on the base.
- Any other code comes from a stack plugin: see that stack's reference.

## Principles

- **Ownership:** one capability, one owner, one reason to change. Group by feature,
  not by technical type.
- **Direction:** delivery edge, then command or query, then policy or model, then
  domain-free infrastructure. Events and integrations run after commit.
- **DRY by meaning:** share proven business knowledge through its owner. Look-alike
  code may stay local. Extract on the third real repeat: server rules that look the
  same often change for different reasons. A rule that must never disagree (money,
  permission, legal) is shared at once ([shared-code](references/shared-code.md)).
- **YAGNI and KISS:** plain functions, explicit imports, the native data layer,
  ordinary tests. Add a layer only for a current need.
- **States are explicit:** one status, one table of allowed moves, one command that
  makes them.
- **Separation:** delivery, rules and storage change for different reasons. Keep
  deciding apart from doing, so rules can be tested on plain values.
- **Composition over inheritance.** Make wrong states hard to express. Name things
  by what they mean. Fail early and clearly.
- **SOLID** as plain habits: [structure](references/structure.md).
- **ACID:** one command owns the all-or-nothing write. Constraints and policies
  protect invariants. Locks, unique constraints or idempotency keys handle real
  races. Report success after commit. ACID does not cover HTTP, email or messages.
- **Separate services:** talk over HTTP or events, never by importing each other's
  code. Never share migration history or write another service's data. When a
  change moves a route between services, flag the gateway change; do not edit
  another repository's infrastructure unasked.
