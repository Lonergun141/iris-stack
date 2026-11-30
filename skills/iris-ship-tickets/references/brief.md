# The helper's brief

The brief is the helper's only context. A stranger could finish from it. No blanks, no
"see above".

```markdown
# Task: <one line>

## Goal
<What done looks like, in two sentences.>

## Ticket
<id, link, full text, comments, image notes>

## Reproduction (bugs)
<steps, REPRO DATA, capture path, exact error, failing request>
First failing test: this case, these values.

## Research
<root cause with file:line, files to change, test cases, migrations, risks>

## Setup
- Repository: <path>. Branch <name> from <base>, already fetched.
- Worktree: <no | path>. Uncommitted files that are not yours: <list>. Never stage,
  stash, change or discard them.
- Read first and follow: <paths of the project's rule files>.
- Skills: <names, and paths when they are not installed>.

## Checks
- Test first. Changed and added tests: <commands, fast flags>.
- Lint, types: <commands>. Guards on the final commit: <commands>.
- One end-to-end test: <folder, name, run command>.
- New failures only. Prove "also fails on <base>" on a clean copy of it.
- Never change a test to make it pass. Change it only when it is wrong, and say why.
- Update the project's records and docs that track this behaviour: <list>.

## Limits
- Stop and report a product decision. Do not pick one.
- Nothing outside the ticket. No push, no PR, no merge.
- Record every process you start; stop only those.

## Report
Per ticket: confirmed or not, root cause, files changed, tests with output, what you did
not check, what you are unsure of. Last line exactly:
BRANCH <name>, HEAD <sha>, TESTS <pass/fail>, MIGRATION <yes/no>, GUARDS <pass/none>
```

- Point at rule files; do not retype rules.
- Helpers in parallel (different repositories, or separate clones the user allowed):
  never the same file, module or screen; one shared file has one owner; only one adds a
  migration per repository; separate number ranges for anything numbered.
- Vague symptom or unknown cause: highest effort. Low effort edits the test.
