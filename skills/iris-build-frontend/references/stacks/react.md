# React

Use with any React project; parts marked (Next) need Next.js. Detect `react` in
`package.json`, its major version, the data layer, and whether React Compiler is on.
React Native: skip rules about the DOM, CSS, hydration, SVG elements and browser storage;
use its own list, navigation and accessibility parts.

The performance rules below restate Vercel's react-best-practices (MIT,
https://github.com/vercel-labs/agent-skills, branch `react-best-practices`, January
2026) in our own words, with limits added. The id in brackets is the source rule.

## Hooks and components

- Logic units are hooks. Name by domain (`useProducts`, `useOrderFilters`); search
  before writing a generic one (`usePagination`, `useModal`, `useDebouncedSearch`).
- A hook returns a small named object, calls services, holds no JSX, has one concern.
- No `fetch` or axios in `.tsx` components.
- Compose with children or slots.
- `memo`, `useMemo`, `useCallback` only for a measured or obvious problem. With React
  Compiler on, usually none.
- Derive during render. Effects only to synchronize with something outside React.

## 1. Waterfalls: critical

- [async-defer-await] Await inside the branch that uses the value.
- [async-parallel] `await Promise.all([a(), b()])` for independent work.
- [async-dependencies] For partial dependencies, start promises early and chain:
  `const user = getUser(); const profile = user.then(u => getProfile(u.id));` then
  `Promise.all`. `better-all` does this, but do not add a package for one case.
- [async-api-routes] (Next) In handlers and actions, create promises first, await
  late. Check authorization before work the caller may not trigger. Attach every
  started promise to an await, so a failure is never unhandled.
- [async-suspense-boundaries] Wrap the slow part in `<Suspense>` and fetch inside it.
  Not for layout-deciding data, above-the-fold content search engines need, small
  fast queries, or where the shift is worse than the wait.

## 2. Bundle: critical

- [bundle-barrel-imports] Import icons and components from their own path, or rely on
  `optimizePackageImports` (Next). Next already rewrites several popular packages:
  check before editing imports, and check that the deep path has types.
- [bundle-conditional] `import()` large modules when the feature turns on.
- [bundle-defer-third-party] Load analytics after hydration. Not early error capture.
- [bundle-dynamic-imports] Lazy-load heavy components (`next/dynamic` or `lazy`).
- [bundle-preload] Call the same `import()` on hover, focus or a flag.

## 3. Server: high

- [server-cache-lru] Cross-request cache with `max` and `ttl`. Key by owner and
  permission, invalidate on write, and expect nothing shared between serverless
  instances unless an external store is used.
- [server-cache-react] (Next) `React.cache()` to deduplicate reads within a request,
  called with equal primitive arguments.
- [server-serialization] Pass a Client Component only the fields it renders.
- [server-parallel-fetching] Make async Server Components siblings, or pass one as
  children, so neither waits.

## 4. Client data: medium to high

- [client-swr-dedup] Use the installed data layer (React Query, SWR, RTK Query) for
  deduplication, caching and mutation. Add one only if the project has none and the
  user agrees.
- [client-event-listeners] One shared listener with a set of callbacks; remove it when
  the last subscriber leaves.

## 5. Re-rendering: medium

- [rerender-defer-reads] Read search params or storage inside the handler when
  nothing rendered depends on them.
- [rerender-memo] Put expensive work in a child behind the early return.
- [rerender-dependencies] Depend on `user.id`, not `user`; derive booleans outside.
- [rerender-derived-state] `useMediaQuery`, not a live width.
- [rerender-lazy-state-init] `useState(() => build(items))` when building is costly.
  Never read browser storage during server rendering.
- [rerender-transitions] `startTransition` for non-urgent updates; never for the value
  of a controlled input.

## 6. Rendering: medium

- [rendering-animate-svg-wrapper] Animate a wrapping element, not the SVG.
- [rendering-content-visibility] `content-visibility: auto` with
  `contain-intrinsic-size`.
- [rendering-hoist-jsx] Hoist large static elements; the compiler does it for you.
- [rendering-svg-precision] SVGO with low precision; check by eye.
- [rendering-hydration-no-flicker] A small inline script may set the theme before
  paint. Constant code only, never user text; add the CSP nonce; suppress the expected
  hydration warning on that element only. Prefer the project's theme library.
- [rendering-activity] `<Activity>` (React 19.2 or later) keeps hidden state. Effects
  stop while hidden.
- [rendering-conditional-render] `count > 0 ? <Badge/> : null`, not `count && ...`.

## 7. JavaScript: low to medium, hot paths

- [js-batch-dom-css] Toggle a class; avoid mixing style writes and layout reads.
- [js-index-maps] `Map` for repeated `.find()`. [js-set-map-lookups] `Set` for
  membership.
- [js-cache-property-access] Lift deep lookups out of hot loops.
- [js-cache-function-results] Module-level cache of a pure function: bounded, and
  never for per-user data on a server.
- [js-cache-storage] Cache storage reads; update on write; clear on the `storage`
  event and when the tab becomes visible.
- [js-combine-iterations] One loop instead of several filters on a large list.
- [js-length-check-first] Length before sort, join or deep compare.
- [js-early-exit] Return at the first decisive result.
- [js-hoist-regexp] Hoist constant patterns; memoize dynamic ones and escape input. A
  `/g` pattern keeps `lastIndex` between calls.
- [js-min-max-loop] One loop for a minimum or maximum.
- [js-tosorted-immutable] `toSorted()`, or `[...items].sort()` for older browsers.

## 8. Advanced: low

- [advanced-event-handler-refs] Keep the newest handler in a ref (or
  `useEffectEvent` where stable) so a subscription is not rebuilt.
- [advanced-use-latest] `useLatest(value)`: a ref updated in an effect, read in
  callbacks, never during render.
