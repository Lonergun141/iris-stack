# Performance

Neutral rules, by payoff. The stack reference gives the framework's form of each.
Based on Vercel's react-best-practices (MIT), restated for any stack.

## 1. Waterfalls (critical)

- Await only in the branch that needs the value. Check cheap reasons to stop first.
- Run independent work together. With partial dependencies, start each task as soon
  as its own inputs exist.
- In a server handler, start independent work at once and await it late. Do not
  start work the caller may not be allowed to trigger.
- Show the shell now and stream the slow part behind its own loading state. Do not
  stream what decides layout, what search engines must see, or what is already fast.

## 2. Bundle size (critical)

- Import the part you use, not a library's whole index, unless the build tool
  already rewrites such imports. Check before changing import style. A project's own
  small index files are fine where it uses them.
- Load large data and modules only when the feature turns on.
- Load analytics, logging and chat after the page works. Keep error reporting early
  enough to catch start-up errors.
- Load heavy or rarely opened components on demand.
- Preload on intent: hover, focus, or a flag that makes use likely.

## 3. Server side (high)

- Deduplicate the same read within one request.
- A cache shared across requests needs a size, a lifetime, a way to invalidate, and
  a key that includes the owner and permission. Without them it leaks one user's
  data to another.
- Send only the fields the client uses. This is also a privacy rule.
- Arrange independent server-rendered parts as siblings so they load together.

## 4. Client data (medium to high)

- Deduplicate and cache requests with the data layer the project has. Do not add a
  second one.
- One global listener shared by all users of it, not one per instance.

## 5. Re-rendering (medium)

- Do not subscribe to state you only read inside an event.
- Put expensive work behind the early exit, in its own component.
- Depend on the exact value, not its container. Derive a boolean outside the effect.
- Subscribe to the derived answer (is it narrow?), not the raw stream (pixel width).
- Compute an expensive initial value once.
- Mark frequent, non-urgent updates as low priority.

## 6. Rendering (medium)

- Animate a wrapper around a vector image, not the image itself.
- Let the browser skip off-screen items in long lists, with a size hint.
- Reuse large static markup instead of recreating it, where the compiler does not.
- Trim coordinate precision in vector images; check the result by eye.
- Apply stored preferences (theme) before first paint, so nothing flashes or
  mismatches. Respect the content security policy.
- Keep expensive, often-toggled views alive but hidden where the framework can.
- Guard conditions that can be 0 or not-a-number, so they do not render as text.

## 7. Code (low to medium, hot paths only)

- Change styles through one class, not property by property.
- Build a map once for repeated lookups; a set for membership.
- Cache a deep property, a repeated pure call, or a storage read. Bound the cache
  and clear it on change, including changes from other tabs and at sign-out.
- Combine several passes over one large list.
- Compare lengths before an expensive comparison.
- Return as soon as the answer is known.
- Create a regular expression once. Beware shared state in a global one, and escape
  user text before putting it in a pattern.
- One pass for a minimum or maximum, not a sort.
- Never sort shared or input data in place. Copy first.

## 8. Advanced (low)

- Keep long-lived subscriptions stable while calling the newest handler.

Do sections 5, 7 and 8 only for a measured or obvious problem. Readability wins ties.
