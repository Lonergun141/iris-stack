# Node and TypeScript servers

Detect `package.json` with express, fastify, koa, hono, nestjs or a full-stack
framework's server handlers; the data library (prisma, drizzle, typeorm, sequelize,
knex, mongoose); the lockfile's package manager; the module system.

| Rule | Form here |
|---|---|
| 3 delivery | Routes, controllers, resolvers, route handlers and server actions call a service. In Nest, providers are the native layer, so dependency injection is fine |
| 4 cycles | No `require` or `import()` inside a function to dodge one; Nest `forwardRef` is a smell. Lazy `import()` for size or cold start is fine |
| 5 errors | No empty `catch`, no floating promise. Use `cause` when wrapping. Express 4 does not catch async errors by itself; Express 5 does |
| 6 money | Integer minor units, `bigint`, or a decimal library. Database `numeric` often arrives as a string: keep it so. `bigint` does not serialize to JSON by itself |
| 7 scope | Owner in the filter: `findFirst({ where: { id, ownerId } })`, not a lookup by id alone, unless a compound unique covers it |
| 8 permission | Guard or middleware on the route, plus the record check in the service. Server actions are public endpoints: check inside each |
| 9 transaction | Prisma `$transaction(async tx => ...)`, Drizzle or Knex `transaction`, TypeORM `dataSource.transaction`. Use only `tx` inside. Most have no after-commit hook: act after the call returns, or use an outbox |
| 9 lock | `select ... for update` (raw in Prisma), or a version column with a conditional update and a count check |
| 10 N+1 | Prisma `include` or `select`, Drizzle relations, TypeORM relations, or DataLoader. Count queries through the client's query log |

- Validate with the project's schema library (zod, valibot, TypeBox, class-validator);
  types alone check nothing at run time. Nest: `whitelist` in the validation pipe.
- Drift: the data library's own status or diff command, read from its installed
  version's help. Never `prisma db push` against a shared database.
- Tests: the manifest's script (vitest, jest, node:test); inject or supertest for HTTP.
- Serverless: bound the pool or use a pooler. Module state survives between requests.
