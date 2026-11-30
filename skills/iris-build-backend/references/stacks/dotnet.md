# C# with ASP.NET Core

Detect `*.csproj` or `*.sln` with `Microsoft.NET.Sdk.Web`; EF Core or Dapper; xUnit,
NUnit or MSTest; the nullable setting.

| Rule | Form here |
|---|---|
| Layers | Built-in dependency injection is native. Do not wrap `DbContext` in a repository unless the project does |
| 3 delivery | Controllers and minimal endpoints map DTOs and call one handler or service |
| 4 cycles | No `IServiceProvider` lookup to hide one |
| 5 errors | No empty catch; `throw;` keeps the stack. No `async void` outside event handlers |
| 6 money | `decimal` with explicit precision in the mapping; name the `MidpointRounding` |
| 7 scope | Filter by id and owner. `FindAsync(id)` can return a tracked record without the query filter |
| 8 permission | A fallback policy that requires sign-in, `[Authorize(Policy)]`, and a resource-based check for the record |
| 9 transaction | One `SaveChangesAsync` is already a transaction. Several steps: `BeginTransactionAsync` inside the execution strategy. `rowversion` token. Act after commit, or use an outbox |
| 10 N+1 | `Include`, projection with `Select`, `AsSplitQuery`; lazy loading off; count commands with an interceptor |

- Pass `CancellationToken`. Never `.Result` or `.Wait()`. `DbContext` is scoped and not
  thread-safe. `IHttpClientFactory` for clients.
- Drift: `dotnet ef migrations has-pending-model-changes` (EF Core 8 or later).
- Tests: `WebApplicationFactory`. The in-memory provider does not enforce constraints.
