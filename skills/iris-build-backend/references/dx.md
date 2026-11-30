# Developer experience

Read this when other developers will call, run, read or change what you build: an API, a
library, a component, a command, a setup step, a build or a test.

## Calling it

- Write the caller's code first. The common case is short; the wrong use is hard to write.
- Names say what it does, in the words the project already uses. One way to do one thing.
- Safe defaults. Required things are required by the type or signature. Options are named.
- The same shape everywhere: names, errors, paging, dates, casing.
- Errors say what happened, why, and what to do next, with the value that caused it (never a
  secret). Fail early, at the mistake. Stable codes for programs, words for people.
- Deprecate with a message that names the replacement and the date.

## Running it

- One command to set up, one to run, one to check. It works from a clean clone, on each
  operating system the team uses, and can be run twice.
- Missing or wrong configuration stops at start and names the setting. An example file lists
  each one, with no real secrets.
- Local data in one step, never from production.
- Fast feedback: one test in seconds, one area in a minute. Say what is slow and why.

## Reading it

- Code that explains itself; comments say why. Small files, shallow nesting, one idea each.
- A newcomer finds the entry point, the owner, and the test of a feature by its name.
- Logs and failures carry the ids needed to find the cause. Tests fail with a message that
  reads like the rule.
- Docs live beside the code and change with it: what it is, the shortest working example,
  the limits. Run the examples. No docs that repeat the code.
- A decision that is hard to undo gets a short record: what, why, what was refused.

## Changing it

- Small, reviewable changes. Moves apart from behaviour. The PR says why, how to check, and
  what could break.
- Checks run the same on a laptop and in CI, and say how to fix what they find.
- No surprise edits: a tool does not rewrite files, commit, or reach the network unless its
  name says so. Destructive commands show what they will do first.
- Remove dead code, flags and old paths when their reason ends.

## Check

- [ ] Followed the setup or the example exactly as written, and it worked.
- [ ] Made the likely mistake on purpose: the error told me how to fix it.
- [ ] Could find the code, its owner and its test from the feature's name.
- [ ] Nobody else's build, types or calls broke; or they were told how to move.
