# PR and QA text (writer)

Give the writer: repository, branch, base, ticket and type, helper's report, review
notes, product check and evidence paths, end-to-end test with its command and result,
and what it may post.

Rules for the writer:

- **Do not touch the working tree.** Another ticket is building there. No checkout,
  switch, stash, add, commit or edit. Push by name (`git push -u origin <branch>`) and
  open the PR by name (head and base).
- If an open PR exists for the branch, the push updates it. Do not open a second one.
- Do not edit code. Report what looks wrong.
- Do not rerun tests. Use the results given. Never claim one you were not given.

## PR body

Readable with no background in the product. The project's template and ticket-link
convention win. Otherwise:

1. One sentence: what changed for whom. 2. The problem, plainly. 3. Each change, plainly.
4. How to test it, step by step. 5. End-to-end test and command. 6. Technical notes:
migrations and order, contract changes, settings, unrelated work. 7. What was run, what
was not, and whether CI ran anything or a reviewer could not review.

Stacked: "Stacked on #<parent>" and "merge after #<parent>".

## QA steps, on the ticket if allowed

Read the routes and screens first. Never invent labels, permissions or outcomes.

```markdown
## QA guide: <feature>
Where: <menu path> · Address: <path> · Target: <environment>
### Steps
1. <exact action, real labels>
   - **Expected:** <what you see>
### Negative checks
- <invalid, unauthorized, repeated or no-op action>
  - **Expected:** <safe result>
### Checks run
- `<command>`: <observed result>
### Not covered
- <gaps, caveats>
```

Every step ends with an expected result. At least one negative check where a path exists.
Steps on a live system must not destroy or change real data. Read the posted comment back.

Last line: `PR <url>, base <branch>, QA <url or "printed">`.
