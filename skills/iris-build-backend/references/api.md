# API and contract design

Read this when adding or changing an endpoint, RPC, GraphQL field, webhook or event.
The project's existing conventions win over these defaults.

## Contract

- Write the contract first: input, output, errors, who may call it. Publish it from
  the source the project uses (OpenAPI, GraphQL schema, protobuf) and commit the
  generated output if the project does.
- Name resources by what callers know. Use methods for their meaning: reads change
  nothing, replace and delete are safe to repeat.
- Return explicit shapes. Never serialize a stored record whole: a new column would
  become public by accident.
- A value the caller may not see is absent or null, never a fake zero or blank.
- One format per concept across the API: ids as opaque strings or numbers, times as
  ISO 8601 with an offset, money as a decimal string or minor units plus currency.

## Input

- Validate at the edge: type, range, length, format, allowed values, and unknown
  fields by the project's policy. Bind only named fields.
- A limit must equal what storage accepts. Wider fails at save; narrower rejects
  valid input.
- Cap page size, body size, list length, nesting depth, file size and query cost.
- Validate business rules in the service, so every way in gets them: API, jobs,
  imports, command line, admin.

## Errors

- One error shape: stable machine code, readable message, field details, request id.
- Separate "you sent something wrong", "not signed in", "not allowed", "not found",
  "conflict", "too many" and "we failed".
- For another owner's record, answer as the project does (not found or not allowed),
  the same way every time.
- No stack traces, queries, file paths or other people's data in a response.

## Lists

- Always bounded. Stable order with a unique tiebreaker. Prefer cursors for large or
  changing data. Allow filtering and sorting only on named, indexed fields.

## Repeats and concurrency

- A create or payment that a client may retry takes an idempotency key: store the
  key with the owner, a fingerprint of the request and the result, unique in storage.
- Detect lost updates with a version or ETag when two people can edit one record.
- Long work returns accepted plus a status to poll or a callback.

## Webhooks and events

- Receiving: verify the signature on the raw body, check freshness, record the event
  id, answer fast, process in a job. Expect repeats and the wrong order.
- Sending: sign, retry with backoff, give an event id, and version the payload.
- An event states a fact that happened. Consumers ignore fields they do not know.

## Change without breaking

- Adding an optional field is safe. Removing, renaming, retyping, tightening or
  changing meaning is not.
- Breaking change: add the new form, move callers, measure the old one at zero, then
  remove it. Old mobile and cached web clients stay alive for a long time.
