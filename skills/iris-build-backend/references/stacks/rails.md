# Ruby on Rails

Detect `Gemfile` with rails, `config/application.rb`, RSpec or Minitest, Sidekiq or
Solid Queue, Pundit or CanCanCan.

| Rule | Form here |
|---|---|
| 2 buckets | `app/helpers` and `concerns` are framework folders: allowed, but no business rules |
| 3 delivery | Controllers call one model method or service for multi-step writes. A plain one-record `save` in a resource controller is idiomatic: accept it when the project does, and say so |
| 5 errors | Rescue a specific error; never a bare `rescue` without re-raise or report. `save!` inside transactions |
| 6 money | `decimal` columns with `BigDecimal`, or integer cents |
| 7 scope | `current_account.orders.find(id)`, not `Order.find(id)`. `policy_scope` for lists |
| 8 permission | `authorize` in each action, with `verify_authorized` on |
| 9 transaction | `Model.transaction` in the service; `with_lock` or `lock_version`. Jobs and mail in `after_commit`. A nested transaction joins the outer one unless `requires_new: true` |
| 10 N+1 | `includes` or `preload`; `strict_loading`; a query-count matcher |

- Strong parameters name each field. A uniqueness validation needs a database
  constraint beside it.
- Migrations: `disable_ddl_transaction!` with `algorithm: :concurrently` for PostgreSQL
  indexes; follow `strong_migrations` if present; commit `schema.rb` or `structure.sql`.
- Jobs take ids or GlobalIDs and handle a missing record. Keep the job class name while
  messages are queued.
- Drift: `bin/rails db:migrate:status` and a clean schema diff after migrating.
