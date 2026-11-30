# Reusable components

Read this when you build, extend or promote a shared component. Where it goes is in
"Shared or local"; this is how to make it worth reusing.

## Before building

1. Search for one that does the job, or most of it. Extend that, if the change keeps
   every current caller the same.
2. Can the platform do it? A native element, a style rule, the installed UI library.
3. Two real callers, or a foundational piece? Otherwise build it in the feature.
4. Write the two callers' code first, as you wish it read. Shape the interface from both.

## Interface

- One job, named for what it is, not for where it was first used.
- Few inputs, with sensible defaults. The common case needs almost none.
- Content goes in as children or slots. Variants are one closed set, not many booleans.
- Impossible combinations cannot be written, where the types allow it.
- Either the caller owns the state or the component does. Support both only when callers
  need both.
- Pass native attributes, events, class and reference through to the real element.
- Words, icons, links and formats come from the caller or the project's translations.
- Events say what happened ("selected"), not what to do.

## Inside

- No fetching, routes, permissions, entity types or business rules. A feature component
  wraps it and adds those.
- No outside margin: the parent decides spacing.
- Tokens only. Works in every theme, at narrow widths, with long text, with no data and
  with large text.
- Accessible by itself: right element and role, label, keyboard, focus, announcements.
- All states: default, hover, focus, disabled, loading, invalid, empty.
- Small pieces that compose beat one that does everything. A headless part plus a styled
  one is worth it only when two looks share one behaviour.

## Changing one

- Find every caller first. Adding an optional input is safe; changing a default, a look
  or the markup is not.
- A flag for one caller is a sign: compose, or keep that caller's version in its feature.
- Breaking change: move all callers in the same change, or keep the old form until the
  last caller has moved.
- Remove it when its last caller goes.

## Prove it

- Tests through what a user sees and does: each behaviour, keyboard included.
- An example per state in the project's catalogue, if it has one.
- Look at two real callers on screen.

## Signs it went wrong

More than about ten inputs; inputs only one caller uses; names like `type2` or `isNew`;
callers overriding its styles; a caller's entity in its types; a copy made because
changing it was risky.
