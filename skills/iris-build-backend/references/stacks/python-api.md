# Python APIs (FastAPI, Flask, Litestar) with SQLAlchemy

Detect `fastapi`, `flask` or `litestar`; `sqlalchemy`, `sqlmodel` or `tortoise`;
`alembic`; uv, poetry, pdm or pip from the lockfile.

| Rule | Form here |
|---|---|
| 3 delivery | Path functions and blueprints parse, check, call a service, map the result |
| 4 cycles | Imports at module top; type-only ones under `TYPE_CHECKING` |
| 5 errors | No bare `except`; `except Exception` re-raises or calls `logger.exception` |
| 6 money | `Decimal` with `Numeric`; never `Float`. A float in JSON input is already inexact: accept a string or minor units |
| 7 scope | `select(X).where(X.id == id, X.owner_id == owner_id)`; `session.get(X, id)` alone is not scoped |
| 8 permission | A dependency or decorator on each route or router, plus the record check |
| 9 transaction | `with session.begin():` in the command; routes do not commit. `with_for_update()` or `version_id_col`. Act after the block, or use an outbox; an `after_commit` event must not use that session |
| 10 N+1 | `selectinload`, `joinedload`; `raiseload("*")` in tests to catch lazy reads |

- `async def` with a blocking driver stalls the loop: use a plain `def` route or an
  async driver. One session per request and per task; never share across tasks.
- Response models on every route. Pydantic: forbid or ignore extra fields on purpose.
- FastAPI `BackgroundTasks` die with the process: not for work that must happen.
- Drift: `alembic check`. Tests: pytest with `TestClient` or httpx, storage rolled back
  per test.
