# Move safety

Read this before moving or splitting a module, route, job or model. Record each
item before the move, then check it after.

## Files and imports

- [ ] Search importers of every symbol you move.
- [ ] Search string references: mock and patch targets, settings, dynamic imports,
      job registries, plugin lists, dependency-container bindings, config files.
- [ ] Add a characterization test first if the behaviour has none.
- [ ] Move the implementation and its tests together.
- [ ] Update every caller and patch target.
- [ ] Delete the old definition. Keep a shim only for importers outside the
      repository, with a removal condition in a comment.
- [ ] Do not add lazy imports to dodge a cycle.

## Public contracts (REST, RPC, GraphQL, events)

- [ ] Preserve path, method, names, auth, permission, request and response shape
      and error mapping, unless the feature changes the contract.
- [ ] Where the router matches in order, register literal paths before dynamic ones.
- [ ] Hit each moved entry point in a test: status plus one representative field.
- [ ] A route that moves between services also needs the gateway's route list
      changed. Flag it; do not edit another repository's infrastructure unasked.

## Background jobs

- [ ] Keep the registered job name exactly. A generated name that follows the
      module path orphans queued and scheduled work.
- [ ] Keep queue, routing, schedule, retries, time limits, acknowledgement and
      idempotency.
- [ ] Pass ids, not loaded records.
- [ ] Dispatch after commit when the job reads rows this transaction writes.
- [ ] The worker still discovers the job, and only once.

## Models and migrations

- [ ] A code-only move produces no migration. The drift check is clean.
- [ ] Keep persisted identity: table, column, constraint and index names, type
      discriminators. Moving a model between owners is a schema change: ask first.
- [ ] Separate schema and data migrations. Data migrations are reversible, or say
      why not.
- [ ] Where migrations form a chain, check the latest one on the base first. Two
      with the same parent break every fresh database.
- [ ] Never copy migrations between services.

## Tests

- [ ] Update imports, fixtures, factories and patch targets.
- [ ] Test the public seam, not private helper shapes.
- [ ] Narrow suite first, then architecture checks.
