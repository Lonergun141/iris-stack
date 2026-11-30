# Go

Detect `go.mod`; the router (net/http, chi, gin, echo, fiber) or gRPC; the data layer
(database/sql, pgx, sqlc, GORM, ent); the migration tool (goose, golang-migrate, atlas).

| Rule | Form here |
|---|---|
| Layers | Small interfaces declared by the consumer, when there is a second implementation or a real boundary |
| 2 buckets | No `util`, `common` or `helpers` packages. `internal/<capability>` |
| 3 delivery | Handlers decode, check, call a service, encode |
| 4 cycles | The compiler refuses them. Do not answer with a shared bucket; move the type to its owner |
| 5 errors | Handle every `err`; wrap with `%w`; log once where handled. Recover only at a boundary, with the stack |
| 6 money | `int64` minor units or a decimal type; never `float64` |
| 7 scope | `WHERE id = $1 AND owner_id = $2`, then check rows affected. Put the owner in the query's signature |
| 8 permission | Middleware for identity; the service checks the action and record |
| 9 transaction | `BeginTx`; `defer tx.Rollback()`; every query uses `tx`. `FOR UPDATE` or a version check. Act after `Commit` returns nil, or use an outbox |
| 10 N+1 | `IN` or `ANY` batches, or a join. Check `rows.Err()` and close rows |

- `context.Context` first, passed down, with a deadline. Every goroutine has an owner
  and an end (`errgroup`). No request data in globals.
- The default HTTP client has no timeout: set one, and set the server's too.
- Verify: `go vet`, the project's linter, `go test -race` on the changed packages where
  supported, generated code rebuilt.
