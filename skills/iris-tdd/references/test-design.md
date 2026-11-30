# Test design

## A good test

- Uses the same way in as a real caller.
- Runs the real code between that way in and the result.
- Has a name that reads as a rule: "a closed account cannot be charged".
- Checks one idea, with values worked out by hand, not by copying the code's formula.
- Owns its data, its clock and its order. Passes alone, twice, and in any order.

## Warning signs

| Sign | Why it hurts | Do instead |
|---|---|---|
| Replaces your own modules with mocks | Tests the wiring you imagined | Run them for real |
| Calls private functions | Breaks on refactor | Go through the public way in |
| Checks call counts or order | Describes how | Check the result |
| Reads the database to check a write | Skips the interface | Read it back through the interface |
| Name says how ("calls the repository") | Says nothing about the rule | Name the behaviour |
| Breaks when only names moved | Tied to the inside | Test from further out |
| Snapshot nobody reads | Passes by updating | Assert the part that matters |
| Sleeps | Slow and flaky | Wait for a condition; control the clock |

Checking stored state directly is right when storage is the contract: an export, an
audit record, a message another system reads.

```text
Weak:    create_user(name); row = query("select ..."); row exists
Strong:  id = create_user(name); get_user(id).name == name
```

## What to replace

Only the edges you do not control: other companies' services, email, payment, time,
randomness, and sometimes files. Prefer a real test database over a fake one. Do not
replace your own classes or anything you control.

For an edge, give each outside operation its own function (`get_user`,
`create_order`) instead of one general `request(path, options)`. Each replacement then
returns one shape, needs no branching, and shows what the test touches.

Keep a replacement honest: match the real provider's documented errors and shapes, and
check it against the real one where the project has a contract or sandbox test.
