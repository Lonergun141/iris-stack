# iris-stack

I'm tired.

Tired of telling my AI agent the same rules every morning. Tired of finding the third
copy of the same button. Tired of 2,000-line files. Tired of "tests pass" with no tests
run. Tired of review comments, ticket updates, and taking screenshots for a guide nobody
asked me about until Friday.

So I wrote it all down once, as skills. Now the agent does it, and I go get coffee.

They work on any stack. They look at your project first, follow your rules, and ask when
they're not sure.

## Why "iris"?

Because I like the song, "Iris" by the Goo Goo Dolls. That's it, that's the reason.

If anyone at work asks, it stands for **Intelligent Routing & Integrated Skills**.

## What I got tired of

| I was tired of... | So now I type |
|---|---|
| Backend services that start clean and turn into a mess | `/iris-build-backend` |
| Rebuilding the same component, and pages that all look AI-made | `/iris-build-frontend` |
| Finding out it was broken after shipping it | `/iris-tdd` |
| Answering review comments one by one | `/iris-ready-pr` |
| Ticket, branch, fix, test, PR, update, repeat | `/iris-ship-tickets` |
| Screenshot, paste, caption, repeat | `/iris-walkthrough` |

## What they actually do

- **[iris-build-backend](skills/iris-build-backend/SKILL.md)**: builds backend services the
  way you would if you weren't tired. APIs, business logic, state machines, shared code,
  databases, background jobs, integrations, security and reliability, in clean small pieces and nothing you don't need.
  A script checks the diff, because I don't trust anyone, me included.
- **[iris-build-frontend](skills/iris-build-frontend/SKILL.md)**: searches before it builds.
  Reuses your components, makes new ones worth reusing, handles loading, empty and error,
  keeps it fast, and respects your design system.
- **[iris-tdd](skills/iris-tdd/SKILL.md)**: one test, make it pass, clean up, next.
- **[iris-ready-pr](skills/iris-ready-pr/SKILL.md)**: reads every review comment, fixes the
  right ones, explains the wrong ones, and tells you when it's ready. You still press merge.
- **[iris-ship-tickets](skills/iris-ship-tickets/SKILL.md)**: paste tickets, get one checked
  PR for each. It stops and asks when a decision is yours. It won't merge unless you said so.
- **[iris-walkthrough](skills/iris-walkthrough/SKILL.md)**: clicks through your web app,
  takes the screenshots, blurs emails and the names you list, and makes the PDF. Never on
  production.

## Nice to use, for everyone

- **UX**: people can finish the task, understand errors, and never lose what they typed.
- **DX**: developers can set it up in one go, call it right the first time, and find things.
- **AX**: AI agents can use it safely too. Clear tools, small answers, errors they can act on,
  and no more power than the person they work for.

## Install

```bash
git clone https://github.com/Lonergun141/iris-stack
mkdir -p ~/.claude/skills
cp -r iris-stack/skills/iris-* ~/.claude/skills/
```

On Windows (PowerShell):

```powershell
git clone https://github.com/Lonergun141/iris-stack
New-Item -ItemType Directory -Force $HOME\.claude\skills
Copy-Item iris-stack\skills\iris-* $HOME\.claude\skills\ -Recurse -Force
```

That's it. Only want one? Copy that one folder. Using another agent? Copy them to where it
keeps its skills.

You need Git. Python 3.10+ for the backend checker, Node 18+ for the walkthrough, and `gh`
or `glab` signed in for PRs.

## Tired of repeating yourself? Same.

The skills read your `AGENTS.md`, `CLAUDE.md` and `CONTRIBUTING.md`. For anything else (test
commands, ticket statuses, test accounts), write it once in either place:

- `.iris/project.md` in your repo, for the team
- `~/.iris/projects/<owner>-<repo>.md` on your machine, just for you

Copy the format from [project-profile](skills/iris-tdd/references/project-profile.md). It's
optional. Permission to merge or post counts only from you or the private file.

## Your stack isn't there?

Backend notes: Django, Python APIs, Node, Rails, Laravel, Spring, ASP.NET, Go. Frontend
notes: React, Next.js. Anything else still works; the skill figures it out from your code
and the docs.

To add one, drop a file in that skill's `references/stacks/`. To remove one, delete it.

## Check that it works

```bash
python tests/test_check_diff.py
node --test tests/*.test.mjs
```

Browser tests run when `PLAYWRIGHT_MODULE_DIR` points to a folder that has Playwright
installed. Prompts to try are in [evals](evals/evals.md). Where every rule came from is in
[traceability](docs/traceability.md).

## Thanks

- React performance rules: restated from Vercel's
  [react-best-practices](https://github.com/vercel-labs/agent-skills/tree/react-best-practices/skills/react-best-practices)
  (MIT).
- Visual design: adapted from Anthropic's
  [Improving frontend design through Skills](https://claude.com/resources/articles/improving-frontend-design-through-skills).
- iris-tdd is a rewrite. The skill it replaces was Matt Pocock's
  [tdd](https://github.com/mattpocock/skills) (MIT), and it keeps his idea of one test at a
  time.

## License

[MIT](LICENSE). Take it.

Now go rest.
