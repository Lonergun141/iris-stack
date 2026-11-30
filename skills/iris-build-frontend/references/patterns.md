# Anti-patterns

Read this when planning a feature or reviewing a change.

1. **God view.** One file with calls, state, filters, a table, dialogs and a form.
   Fix: thin entry view; extract views, logic units and services.
2. **Calls in a view**, often in an effect with hand-made loading flags. Fix:
   service, then logic unit, then view. The view never sees a URL.
3. **Copy-paste UI.** A second badge, dialog or pagination because nobody searched.
   Fix: workflow steps 3 to 6; reuse or extend; promote on the second user.
4. **Parallel types.** One entity declared four ways. Fix: one canonical type,
   variations derived from it.
5. **Type laundering.** Untyped responses asserted into shape in the view. Fix: type
   the service once.
6. **Flag explosion.** Each boolean doubles the states. Fix: composition, or two
   components.
7. **Premature abstraction.** A shared piece for one caller, with options for
   imagined needs. Fix: concrete first; share on the second real use.
8. **Syncing state with state.** Watchers that set state that triggers watchers.
   Fix: derive values; explicit handlers; effects only for outside systems.
9. **Interactivity at the top.** Making a whole page client-side for one search box.
   Fix: keep interactivity in small leaves.
10. **Spinner-only loading.** Layout jumps when data lands. Fix: loading that mirrors
    the layout, plus designed empty and error states.
11. **Do-everything logic unit.** Fetches, filters, pages, manages dialogs, exports.
    Fix: one concern each, composed in the view.
12. **Rewrite as refactor.** Asked for a column, rewrote the module. Fix: smallest
    diff; separate commits for extractions.
13. **Default look.** The same font, gradient and three cards as every other page.
    Fix: the design system, or a direction written down first.

## What good looks like

For "list reviews with search, paging, add, edit, delete":

- the entry view is a table of contents;
- the table, columns, dialog, toolbar, loading and empty views are separate;
- one logic unit loads and changes data, another owns the dialog;
- one service file is the only place that knows URLs;
- "filter by rating" touches the toolbar, the filter type and the service
  parameters, and nothing else.
