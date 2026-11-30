---
name: iris-tdd
description: Build features and fix bugs test-first, one behaviour at a time, with a red-green-refactor loop. Use when asked for TDD, test-first, red-green-refactor, a regression test before a fix, or integration-style tests, in any language or test runner. Do NOT use to add tests after the fact to untouched code, or for browser sign-off of finished work.
---

# Test-driven development

A test says what the system does for someone who uses it. It should keep passing when
you rewrite the inside, and fail when the behaviour is wrong.

## Step 0: detect

Read [project-profile](references/project-profile.md), then find: the test runner, the
command for one test and for one file, where tests live, how they get data, and one
good test near the code you will change. If two runners fit, ask. If there is no test
setup, ask before adding one.

Load the file in `references/stacks/` for the runner, if any. Read
[test-design](references/test-design.md) before the first test, and
[design-for-testing](references/design-for-testing.md) when you shape an interface.

Run one existing test first. If it cannot run, fix or report that before writing code.

## Plan

Use the project's own words (glossary, decision records, existing names) in test
names and interfaces. Before any code:

1. Name the public interface you will test through: a call, an endpoint, a screen, a
   command. Say what changes in it.
2. List behaviours, not steps. Put the ones that matter most first: money, access,
   data loss, the reported bug, complex rules. You cannot test everything; say what
   you leave out.
3. Look for a smaller interface with more behind it, and for dependencies that should
   be passed in.
4. Get the user's agreement on the interface and the list.

A ticket, plan or brief that already names the interface and the cases counts as
agreement. A delegated run with no user follows its brief and reports any choice it
had to make.

## The loop

One behaviour at a time, from end to end:

1. **Red.** Write one test for one behaviour. Run it. It must fail because the
   behaviour is missing. A typo, a missing import, a broken fixture or a pass is not
   red: fix the test.
2. **Green.** Write the least code that makes it pass: reuse what the project, language
   or platform has before writing more. Run it, and the tests beside it.
3. **Learn.** Let what you found choose the next test.

The first pass is a tracer: the thinnest case that goes through every real layer.

```text
Wrong:  test1 test2 test3  ->  code1 code2 code3
Right:  test1 -> code1   test2 -> code2   test3 -> code3
```

Never write all the tests first. Bulk tests describe code you imagined: they check
shapes and signatures, pass when behaviour breaks, and lock in a design you have not
tried yet.

Do not write code for tests that do not exist yet. Do not weaken, skip or delete a
test to get green. Change a test only when the test is wrong, and say why.

## Bugs

Reproduce first, with the reported values. The test fails for the reported reason,
through the interface the reporter used. Fix the cause in the shared place, then check
the test fails again without the fix.

## Refactor

Only on green. Run the tests after each step.

- Remove duplication that means the same thing.
- Put more behind a smaller interface; merge thin pass-through modules.
- Split long functions into private ones; keep testing from outside.
- Move logic to the data it uses.
- Give a bare value with rules its own type.
- Apply SOLID where it falls out naturally.
- Fix what the new code shows to be wrong nearby, if it is in scope. Otherwise note it.

Still red? Get to green first.

## Each cycle

```text
[ ] The test describes behaviour, in the project's words
[ ] It uses the public interface only
[ ] I saw it fail for the right reason, with a message that says what broke
[ ] It would survive a rewrite of the inside
[ ] The code is the least for this test; nothing speculative
```

## Finish

Run the changed test files and the project's lint and type checks. Report behaviours
covered, the command and its real output, what is untested and why, and any failure
you proved was already on the base.
