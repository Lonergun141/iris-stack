# Visual design

Read this only when the look is yours to decide: no design system yet, or a request
to design, redesign or polish. An existing design system or brand outranks every
line here.

Adapted in our own words from Anthropic's article "Improving frontend design through
Skills" (https://claude.com/resources/articles/improving-frontend-design-through-skills),
with accessibility and speed limits added.

## The problem

Without direction, generated pages drift to the statistical middle: the same sans
font, a purple gradient on white, a centred hero, three equal cards, little motion.
People recognise it and dismiss it. Banning one default only creates the next one,
so choose for this product, not from a list.

## Decide before building

Write four lines, then build only what serves them:

1. **Who and why:** the reader, the job, the feeling it should leave.
2. **Direction:** one specific idea drawn from the subject (its materials, era,
   tools, place, culture), not an adjective like "modern".
3. **System:** typefaces, dominant and accent colours, surface, motion idea, as
   variables or tokens.
4. **One memorable thing**, and what stays quiet so it can be seen.

Guidance sits between exact values and vague wishes. Fix the principles; choose the
values per project. If you build several options, make them differ in light or dark,
type, layout and idea, not only in colour.

## Type

- Type carries most of the quality. Choose it first.
- Avoid the reflex choices: Inter, Roboto, Arial, Open Sans, Lato and plain system
  fonts. Also avoid the reflex replacement: Space Grotesk appears almost as often.
- Starting points, not a menu: monospace or code (JetBrains Mono, Fira Code);
  editorial (Playfair Display, Crimson Pro, Newsreader); technical (the IBM Plex
  family, Source Sans 3); characterful (Bricolage Grotesque).
- Pair by contrast: display with monospace, serif with geometric sans, or one
  variable family across extreme weights.
- Use weight extremes (100 to 200 against 800 to 900), and size jumps of three times
  or more between display and text. Half-steps look undecided.
- Commit to one distinctive face and use it on purpose.
- Check it has the languages, weights and number shapes the content needs. Load few
  files, from a hosted font service or your own host as the project's privacy rules
  allow, with a matched fallback so text does not jump.

## Colour

- Commit to one palette and hold it in variables.
- Dominant colour with a sharp accent beats many timid, equal colours.
- Find colour in the subject, in editor themes, in places and cultures. Use cultural
  references with care and only where they belong.
- Avoid the purple-on-white gradient cliché.
- Text contrast: at least 4.5:1, or 3:1 for large text. Colour is never the only
  signal.

## Space and layout

- Break the predictable stack where the content earns it: asymmetry, overlap, a
  strong edge, deliberate density or emptiness. Dense tools stay dense and calm.
- Build hierarchy with size, weight and space before boxes and borders.
- Avoid cookie-cutter sections that could belong to any product. Use real content.

## Background

- Build depth that fits the direction: layered gradients, pattern, texture, light.
  A flat colour is right when the direction is flat on purpose.
- Nothing behind text that hurts reading or scrolling speed.

## Motion

- One well-staged entrance, with staggered delays, beats scattered small effects.
- Prefer plain CSS. In a component framework, use its animation library if the
  project already has one.
- Every other movement explains something: state, cause or place.
- Animate transform and opacity. Honour reduced motion, and never delay the task.

## Themes

A named theme (a genre, era or material) is a strong lever. Spell out what it does to
palette, frames, texture, light and type so it reaches every part, not only the hero.

## Check

- [ ] Could this page belong to another product? Then it is not finished.
- [ ] Compared with the last thing you made: not the same font, layout and mood.
- [ ] Type, colour, space, background and motion serve the direction.
- [ ] States, dialogs, forms and errors follow it too.
- [ ] Contrast, keyboard, narrow width, reduced motion, font loading checked.
- [ ] Seen in a real browser, not only in code.
