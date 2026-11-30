# Review a helper's branch

A report is a claim. Check it. This is review only: it merges nothing.

1. **List the claims:** tests pass, bug confirmed, "also fails on the base".
2. **Read the source changes first, alone.** Does it fix the cause, or hide the symptom?
   Is anything there that the ticket did not ask for, or built for a need nobody has? Does
   it rebuild something the project already had?
3. **Check every new limit** (length, minimum, maximum, size) against what storage
   accepts. Larger fails at save; smaller rejects valid input. Write "limit, column,
   match or not".
4. **Read the tests apart.** They go through the real way in. They would fail without
   the fix: for a bug, run them on a clean copy of the base. Reject a test edited to pass.
5. **Read the docs and records.** They match the code. Then check the experience of whoever
   the change is for: the person (can they finish the task, and recover from a mistake?), the
   developer (is it easy to call right, with errors that say the fix?), the agent (strict input,
   errors it can act on, safe to repeat?).
6. **Check "also on the base"** yourself. Not proven is not accepted.
7. **Check the guards and the last line** belong to this head commit.
8. **Ask for shared code:** does anything that worked before change? If the ticket is an
   addition, existing results must be the same: existing tests untouched and passing.
   Where one customer asked for a new rule and others share the setting, it is a new
   option that defaults to today's behaviour.

Any failure: send back the exact finding. Do not fix it silently.

Report three lists: checked and fine; checked and a problem; not checked, and why. Never
say "reviewed" about a file you did not open.
