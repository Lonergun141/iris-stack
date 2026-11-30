# Data

Read this when changing a schema, query, transaction or cache. Check what your
store really supports before relying on it.

## Model

- Let storage protect the truth: not-null, unique, foreign key, check. Code checks
  give good messages; constraints survive races.
- Uniqueness for owned data includes the owner.
- Store times in UTC with a zone-aware type; store a calendar date as a date; store
  the zone name when local rules matter. Use one clock source per decision.
- Money: exact type, currency beside it, rounding in one place. Splits must add up to
  the total.
- Store facts; derive the rest. If you store a derived value, name its one writer and
  how it is rebuilt.
- Deletion: choose hard, soft or archive on purpose, with its effect on uniqueness,
  references, reads and privacy requests.
- Keep who, what and when for changes people will ask about.

## Queries

- Select what you need. Bound every read. Filter in the store, not in memory.
- Preload relations you will touch; batch lookups by key.
- Index for real filters, joins and orders, the owner column first in multi-tenant
  tables. Read the query plan with realistic volumes before and after.
- Parameters always; never build a query from text. Allowlist dynamic sort and column
  names.
- Aggregate in the store. Watch counts and deep offsets on large tables.

## Transactions and races

- One command, one transaction, as short as possible. No network call or user wait
  inside.
- Check-then-act needs protection: unique constraint, conditional update
  (`... where version = ?`, then check the affected count), row lock, or stricter
  isolation with a retry. Know your default isolation level.
- Take locks in one order. Retry the whole transaction on deadlock or serialization
  failure, a few times, only when its effects are safe to repeat.
- Work that must follow a commit: after-commit hook, or an outbox row written in the
  same transaction when losing it is not acceptable. Consumers handle repeats.
- Across services there is no shared transaction: use steps with compensation, and
  make the in-between states visible.
- Stores without multi-record transactions: design one document or key per invariant,
  use conditional writes, and say what can be seen half-done.

## Migrations

- Expand, migrate, contract, across releases: add the new form; write both; backfill;
  read the new; stop writing the old; drop it later. Old and new code must both work
  with the schema at every step.
- Read each generated migration: only the intended changes, defaults, nullability,
  delete behaviour, parent, no surprise drops.
- On large live tables avoid long locks: build indexes online where supported, add
  constraints unvalidated then validate, backfill in small batches that can resume.
- Separate schema and data changes. Make data changes repeatable, and reversible or
  explained. Test upgrade from the base, and rollback where promised.
- Never edit a migration that has run elsewhere. Rebase before generating one, and
  fetch the base again just before merging.
- Deleting or rewriting real data needs a backup and the user's explicit yes.

## Caches

- Cache after measuring. Every entry has an owner in its key, a lifetime, a size bound
  and a way out. Decide what staleness is acceptable.
- Protect against a rush on one expired key. A cache failure slows the app; it does
  not break it.
- Permissions and money are read from the source unless staleness is agreed.
