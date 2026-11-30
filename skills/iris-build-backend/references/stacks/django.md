# Django

Use with Django, Django Ninja or DRF, Celery, and pytest-django. Versions and
commands come from the project.

## Detect

`manage.py`, `django` in the requirements, `config/settings*`, `pytest.ini` or
`[tool.pytest.ini_options]`. The checker turns on its Django plugin when it finds
`manage.py`, and uses that file's folder as the backend root.

## The rules in Django terms

| Rule | Django form |
|---|---|
| 3 | In `api.py`, `api/`, `api_routes/`, `views.py`, routers and endpoints: no `.save()`, `.delete()`, `.objects.create/update/delete/get_or_create/update_or_create/bulk_*`, no queryset `.update()` |
| 4 | Import at module top. If that cycles, fix the direction or call the owner's `public.py`. When a project rule needs a call-time import (for example a sibling app's models), mark the line `# lazy-import: <reason>` |
| 5 | No bare `except:`. `except Exception` re-raises or calls `logger.exception(...)`. `# noqa: BLE001` on the line is an accepted marker |
| 6 | `Decimal` and `DecimalField`; never `float()` an amount and never a money `FloatField`. `quantize(Decimal("0.01"), ROUND_HALF_UP)` or the project's helper. A genuine non-money float: `# float-ok: <reason>`. Convert to float only in a response schema that already returns numbers |
| 7 | A custom manager may filter nothing by itself. Filter explicitly unless you have read it |
| 8 | The project's decorator or permission class on every route, with a 403 test |
| 9 | `@transaction.atomic` on the command, `select_for_update()`, `transaction.on_commit(partial(task.delay, ...))` |
| 10 | `select_related`, `prefetch_related`; `django_assert_num_queries` or `assertNumQueries` |

## Layout

```text
<app>/<feature>/
  __init__.py  service.py  tests/test_service.py
  # when needed: api.py schemas.py tasks.py commands.py queries.py policies.py
  #              events.py handlers.py integrations/<system>.py
<app>/public.py                 # in-process contract for other apps
<app>/models.py or models/      # keep discovery and identity intact
```

`service.py` (singular) is the default home. A cohesive `services.py` or `services/`
may stay. Keep a central model registry when the app has one; model registration
only in its `__init__.py`.

## Command sample

```python
# <app>/<feature>/api.py
@router.post("/{company_id}/records/{record_id}/approve", response=RecordOut)
@require_permission("approve_records")          # the project's own decorator
def approve(request, company_id: int, record_id: int):
    return commands.approve_record(company_id=company_id, record_id=record_id, actor_id=request.auth.id)


# <app>/<feature>/commands.py
@transaction.atomic
def approve_record(*, company_id: int, record_id: int, actor_id: int) -> Record:
    record = Record.objects.select_for_update().get(company_id=company_id, id=record_id)
    policies.require_approvable(record, actor_id=actor_id)
    record.status = Record.Status.APPROVED
    record.approved_by_id = actor_id
    record.save(update_fields=["status", "approved_by_id"])
    transaction.on_commit(partial(tasks.notify_record_approved.delay, record_id=record.id))
    return record
```

New functions take keyword-only arguments and type hints.

## Ninja

- One `Router` per feature, registered in the app's aggregator. Literal paths
  (`/x/page`) before dynamic ones (`/x/{id}`): a later literal `GET` can answer 405.
- `response=` on every route. Return schemas or models.
- Map domain errors with `HttpError` in the API layer only.

## Moving things

- Search `patch("old.module...")`, settings, `importlib`, Celery `include`.
- Keep a task's `name=`, queue, beat entry, retries, time limits and `acks_late`.
- Keep `app_label`, `db_table`, constraint and index names.
- Base leaf: `git ls-tree --name-only <base> <app>/migrations/ | tail -3`.

## Verify

- `ruff check <changed files>` (or the project's linter).
- `python manage.py makemigrations --check --dry-run` when models changed.
- Tests: `pytest <paths>`. Confirm the settings module pytest reports is the test
  one; an exported `DJANGO_SETTINGS_MODULE` can override the ini file. `--reuse-db`
  keeps runs fast, `--create-db` once after a migration or a branch switch across
  migrations. `--lf` and `-k` while iterating.
- Clean base without a worktree: `git archive <base> | tar -x -C <empty folder>`,
  then the same test command there.
- Windows Git Bash with Docker: `export MSYS_NO_PATHCONV=1`.

## Checker codes

- `api-orm-write`: move the write into a service or command.
- `call-time-import`: module top, or fix the direction, or the marker above.
- `blind-except`, `float-money`, `float-field`: see the table.
- `models-changed` (warning): run the drift check and commit the migration.
