# PHP with Laravel

Detect `composer.json` with laravel/framework, `artisan`, Pest or PHPUnit, Pint or
PHP-CS-Fixer, Larastan.

| Rule | Form here |
|---|---|
| 3 delivery | Controllers use a FormRequest, a policy, and one action or service |
| 5 errors | No empty `catch (\Throwable)`; rethrow or `report($e)` |
| 6 money | `decimal` casts (strings) with bcmath or a money library, or integer cents |
| 7 scope | Find through the owner's relation, or use scoped route bindings. A global scope can be removed and does not cover raw queries |
| 8 permission | Policy or Gate on each route; a FormRequest `authorize()` that returns true is not a check |
| 9 transaction | `DB::transaction` in the action; `lockForUpdate()`. Jobs `->afterCommit()` or `after_commit` on the connection; listeners `ShouldHandleEventsAfterCommit` |
| 10 N+1 | `with()`, `loadMissing()`; `Model::preventLazyLoading()` outside production |

- Use validated input only; name `$fillable`. Never create from the whole request.
- `env()` only in config files: elsewhere it is empty once config is cached.
- Queue workers keep old code until restarted.
- Drift: `php artisan migrate:status` and `migrate --pretend`. `migrate:fresh` destroys
  data: local test databases only.
