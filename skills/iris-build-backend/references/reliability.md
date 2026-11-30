# Reliability and operations

Read this when a change calls another system, runs in the background, changes
configuration, or could be slow.

## Calling other systems

- Every call has a connect and total timeout, shorter than the caller's own. Reuse
  clients and pools; bound the pool.
- Retry only what is safe to repeat and only temporary failures: a few times, growing
  delay with randomness, honouring the server's retry hint. Retry in one layer only.
- Decide what happens when it is down: fail clearly, queue, or a labelled fallback.
  Never invent data. Stop calling something that keeps failing.
- Wrap each provider in one adapter. Check its responses like user input.

## Background work

- Assume each job runs more than once, late, out of order, or twice at the same time.
  Make the effect repeatable: unique key, state check, or recorded result.
- Pass ids, re-read current state, check it still makes sense.
- Limits: attempts, time, concurrency, queue length. Failed work ends somewhere a
  person can see and replay it.
- Large work goes in chunks that can resume. Scheduled work says which zone, and what
  happens if it was missed or overlaps.
- Deploy safety: old queued messages meet new code, and the reverse.

## Process life

- Start only with valid configuration, and say which value is wrong without printing
  secrets. On stop: refuse new work, finish or hand back current work, close pools.
- Liveness says the process works; readiness says it can serve. Neither should fail
  because an optional dependency is slow.
- Keep state out of process memory when more than one instance may run. In shared
  memory, no per-request or per-user data.
- Async code: no blocking calls on the event loop; every started task is awaited or
  supervised; cancel and deadline are passed down. Threads: guard shared state.

## Configuration and flags

- Settings differ by environment, code does not. Name constants; make values that
  customers may need different into settings, with today's value as the default.
- New risky behaviour starts behind a switch, with an owner and a removal date.

## Seeing what happens

- Structured logs with request or trace id, owner id, operation, outcome and duration.
  One log where the error is handled, not at each layer.
- Measure rate, errors, duration and saturation for each entry point and dependency,
  plus the business outcome. Label values stay few: no ids as labels.
- Alerts name a symptom users feel and what to do.

## Speed

- Measure first with realistic data: query count and plan, then payload, then code.
- Bound everything: results, loops, concurrency, memory. Stream large bodies.
- Move slow work out of the request when the caller does not need its result.
- State the before and after. No measurement, no speed claim.

## Release

- Old and new versions run together during a deploy. Schema, messages, cache and API
  must work for both.
- Know the way back before going out. Order: additive schema, code, switch, cleanup.
