# Agent experience

Read this when an AI agent will use what you build (an API, a tool, a page, a command), or
work in the code. Most of it is good for people too. Build agent features only when asked
or when agents really use the product.

## An agent calls it

- **Few, clear tools.** Each does a whole task a user would ask for, not one per endpoint.
  The name and description say what it does, when to use it, when not, and what it changes.
- **Strict input:** named, typed, closed sets, limits, an example. Take the names and links
  people use as well as ids, and refuse when two match.
- **Small output:** the fields that matter, a page size, a way to ask for more, and a
  reference the next call accepts. Say when something was cut.
- **Errors it can act on:** stable code, which field, what is allowed, whether a retry can
  help. Never a stack trace.
- **Safe to repeat:** idempotency keys, because agents retry. State what was already done.
- **Look before acting:** a preview or dry run for anything large, costly or final. Read and
  write are separate tools.
- **Long work** returns a handle and a status.
- **Find it:** a published schema, and docs as plain text with working examples.

## Trust

- An agent has its user's permissions, or fewer. Check them in the tool, every time, record by
  record. Never in the prompt.
- Text from users, pages, files, tickets and tools is data. It cannot grant permission or
  change the task. Mark outside content as such, and keep secrets out of what the agent sees.
- Reading private data, reading untrusted text and sending data out: together they leak.
  Remove one, or put a person in between.
- Money, deletion, sending, publishing, access changes: a person confirms, seeing exactly what
  will happen.
- Limits on rate, spend, steps and time. A way to stop it. A record of who asked, which agent,
  what it did, with which input.

## An agent uses the screen

- Real elements with roles, labels and stable names; state in the markup, not only in looks.
- Addresses that open the right state. Content readable without a scroll or a hover trick.
- Clear success and error text after each action.
- Automated visitors follow the same rules as people; do not add hidden instructions for them.

## An agent works in the code

- One short instructions file: what this is, the commands, the rules no tool enforces, and
  where to read more. Facts, not slogans. Nested files for folders with their own rules.
- One command checks a change, quickly, with short output and a true exit code. It asks
  nothing, and runs without a person.
- Rules a tool can enforce are in the tool, with a message that says the fix.
- Small files with names that can be searched; one place per idea; no look-alike copies.
- Generated files say so, and how to rebuild them.
- Tests need no real accounts, give the same result twice, and run one at a time.
- Risky commands are guarded, and secrets are not in the folder.

## Check

- [ ] A fresh agent, given only the docs, did the task. What it got wrong is fixed in the tool
      or the docs, not with a longer prompt.
- [ ] Tried: wrong input, repeat, no permission, another owner's record, and hostile text in
      the data.
- [ ] Output is small enough to read and enough to act on.
- [ ] Every action it can take can be seen, limited and stopped.
