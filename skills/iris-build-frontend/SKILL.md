---
name: iris-build-frontend
description: Build, change, design or refactor user interfaces - pages, screens, components, forms, tables, dialogs, client logic, styling, loading speed. Use when asked to add a page or component, build a form or table, split an oversized view, improve how a page looks, fix a slow or janky screen, or design a new landing page or app screen, in any framework. Searches for reusable pieces before building, gives every piece one job and one home, covers loading, empty and error states, and applies performance and visual-design rules that respect the project's design system. Do NOT use for server-only code (use iris-build-backend).
---

# Build frontend

Pages are compositions of small parts. Three layers, one job each: **views** render,
**logic units** (the stack's hooks, composables, stores, controllers, view models)
hold behaviour, **services** do input and output.

## Step 0: detect the stack

Read [project-profile](references/project-profile.md), then find: framework and
router, language and strictness, styling and design tokens, shared UI library, data
layer, form and validation tools, and the test, lint, type and build commands. If
two answers fit, ask.

Then load what matches:

- the files in `references/stacks/` for the stack you detected, if any. With
  none, apply these rules with the project's own tools.
- [performance](references/performance.md) when data loading, bundle size, lists,
  animation or a slow screen is involved.
- [design](references/design.md) when the look is yours to decide (see Design).
- [ux](references/ux.md) when a change affects what a person sees, does or waits for.
- [dx](references/dx.md) when other developers will use it; [ax](references/ax.md) when AI
  agents will use the screen or work in the code.
- [patterns](references/patterns.md) when planning a feature or reviewing one.
- [reusable-components](references/reusable-components.md) when building, extending or
  promoting a shared component.

Use the project's language. Never convert it unasked. A server handler that lives
in a frontend repository follows iris-build-backend.

## Where code goes

Take structure from the first of these that answers:

1. the project's written rules; 2. the profile; 3. the stack reference; 4. one
question to the user, whose answer you offer to record.

**Neighbours never decide structure by themselves**, because the nearest folder is
often the exception. Take two things from neighbours: what already exists to reuse,
and code style (naming, validation, error and loading handling, data library).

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

## Workflow

Never generate code immediately.

1. **Analyze.** Read the feature's entry view and subfolders. For a new feature,
   read its route parent and the closest siblings. Find what exists, what changes,
   and who owns it.
2. **Map the feature** for reuse, not imitation.
3. **Locate the shared library.** Use the recorded path if there is one. Otherwise
   search for it, read two of its components, and offer to record it. Confirm by
   searching before you say there is none.
4. **Search components.** Before creating any button, input, table, dialog, card,
   badge, avatar, form field, pagination, search, filter, skeleton or empty state:
   shared library first, then siblings. Duplicated UI is a defect.
5. **Search logic units** by name and by concept (paging, modal, debounce, entity).
6. **Search services, types, utilities, constants, validation** by entity name.
7. **Read nearby code** for conventions. Your code should match its style.
8. **Plan, then build.** State what you reuse, what you build in the feature, and
   what you build shared. Then implement.

Steps 3 to 6 are independent: run them as one parallel batch. On larger tasks, hand
steps 3 to 7 to a search subagent if you have one, and take back only a short
report: shared library and its useful exports, reuse hits with paths, named gaps,
conventions. Skipping steps 4 to 6 is the worst failure of this skill.

## Shared or local

| The piece is | Put it |
|---|---|
| Foundational (button, input, dialog, table, toast, layout) or already needed twice | Shared |
| Tied to one entity's rules | In the feature; extract any missing primitive to shared |
| Plausibly reusable, one user today | In the feature; flag it as a promotion candidate |

- Create a shared library only when a truly shared piece needs a home. Follow the
  project's aliases and export style, start minimal, and say you created it.
- Share on the second real use, shaped by both callers. "Shared" means foundational
  or reused, never speculative.
- Keep code in the deepest folder that owns it. Promote to the feature root when
  siblings share it, and to the app when a second feature does.

## Decomposition

Roles, only those the feature needs: layout, feature view, dialog, form, table (with
column definitions apart), filter, card, state views.

- One responsibility each. If you describe it with "and", split it.
- The entry view is a thin composition, well under 100 lines: no business logic, no
  network calls.
- Prefer composition over flags. Three or more variant booleans means two
  components or a composed one.
- A category (logic units, schemas, helpers, types) gets its own folder when it
  reaches a second file, as you build. Until then it sits in the feature's one
  folder for non-view code. No loose logic files, no empty folders.
- About 500 lines per file at most, unless the project says otherwise. Extract in
  this order: column definitions, dialogs, form and schema, logic, service calls,
  types and constants.

## Logic, services, types

- Move behaviour out of a view when it grows calls, mutations, derived state,
  filtering, paging, debouncing or multi-step effects. Name by domain. One concern
  each, with a small named result.
- **No network calls in views.** Every path ends at one service layer, in the
  folder the project already uses. Only services know URLs. Reuse the shared client
  (auth, base address, errors); never create a raw one in a feature.
- Use the strictest types the project supports. No escape hatches; narrow unknown
  data at the boundary. Type responses in the service so the rest inherits. Reuse
  and derive from canonical types; never redeclare an entity.
- Closed sets for statuses, tabs and modes, not loose strings. Typed route
  parameters, and no hardcoded tenant, workspace or id.
- State lives at the lowest place that needs it. Derive values; do not sync copies.

## Experience

- **UX:** name the task first. Every view answers where am I, what can I do, what just
  happened. Never lose typed work; prevent, undo, then confirm.
- **DX:** write the caller's code first; easy to use right, hard to use wrong.
- **AX:** real roles, labels and addresses, and text that says the result, so agents and
  assistive tools can work the screen.

## Every asynchronous view

Decide all three at planning time: **loading** that mirrors the final layout,
**empty** with an icon, a message and the main action, **error** the user can
recover from. A spinner alone is not a loading state.

## Performance

In order of payoff (details in [performance](references/performance.md)):

1. No waterfalls: start independent loads together, wait late, stream slow parts.
2. Ship less: no whole-library imports, load heavy or rare parts on demand.
3. Send the client only the fields it uses; deduplicate requests.
4. Paginate by default; virtualize only long lists; debounce search.
5. Optimistic updates only where rollback is handled.
6. Tune rendering only for a measured or obvious problem.

A speed claim needs a before and after measurement.

## Design

**The project's design system always wins.** (An untouched starter theme or component
kit is not one: ask which look is wanted.) Use its tokens, spacing, components and
type. No one-off colours or sizes when a token exists. Do not restyle a screen you
were asked to change in function.

[design](references/design.md) applies only when the look is yours to decide: a new
product or page without a design system, or a request to design, redesign or
polish. Inside a design system, use it only for hierarchy, rhythm and states.

Always: responsive, with tables checked at narrow widths; real buttons and labels;
keyboard-reachable dialogs with focus handled on open and close; visible focus; text
alternatives; readable contrast; reduced motion respected. Show people words, never
raw system codes.

## Principles

- **One source of truth** for each value, type, rule and style. Derive the rest.
- **DRY by meaning.** Share the same idea, not the same shape. In views the second real
  use is enough, because drifting copies of one control confuse people.
- **Single responsibility, small interfaces, composition over configuration.**
- **Separation:** views, logic and services each test and change alone.
- **Make wrong states hard to express**: one status, not several booleans.
- **Progressive:** content and the main action work before the decoration does.

## Refactoring

- Preserve behaviour.
- Extract and dedupe in steps; never rewrite a module wholesale.
- Improve what you touch: split an oversized file, lift duplicated UI, move stray
  calls to the service.
- One refactor concern per commit; never mixed with a behaviour change.
- A large refactor out of scope: do the minimal safe version and note the rest.

## Verify

Run the project's tests for what you changed, then lint and types. A passing build
does not prove types or lint: some projects switch those off in the build. Look at
the changed screen in a real browser or device, at a wide and a narrow size, in each
state you can reach, and say which you could not.

## Checklist before "done"

- [ ] Nothing speculative; no new dependency without a yes
- [ ] Searched first; named what was reused
- [ ] Shared, local and promotion candidates decided on purpose
- [ ] Placement follows "Where code goes"; no loose logic files; second-file rule
- [ ] One responsibility each; entry view thin; files within the limit
- [ ] No business logic or network calls in views
- [ ] Types as strict as the project allows; canonical types reused
- [ ] State at the lowest place; nothing duplicated
- [ ] Loading, empty and error states; loading mirrors the layout
- [ ] No new waterfall, whole-library import or oversized payload
- [ ] Walked the task start to end, by keyboard and on a narrow screen
- [ ] Design system respected, or the design direction stated
- [ ] Keyboard, labels, contrast, narrow width checked
- [ ] Naming and idioms match nearby code
