# Java or Kotlin with Spring Boot

Detect `pom.xml` or `build.gradle*` with spring-boot; JPA, JDBC, jOOQ or R2DBC; Flyway
or Liquibase. Use the wrapper (`./mvnw`, `./gradlew`).

| Rule | Form here |
|---|---|
| Layers | Constructor injection, services and repositories are native. No interface for one implementation |
| 3 delivery | `@RestController` maps DTOs and calls one service. No repository there, no entity in a response |
| 4 cycles | No `@Lazy` or `ApplicationContext` lookup to hide one |
| 5 errors | No empty catch; map in `@ControllerAdvice`. By default only unchecked exceptions roll back |
| 6 money | `BigDecimal` with explicit scale and `RoundingMode`; compare with `compareTo` |
| 7 scope | `findByIdAndOwnerId`, not `findById`. Hibernate filters do not cover lookup by id |
| 8 permission | Request or method rules, deny by default, plus the record check |
| 9 transaction | `@Transactional` on the service's public method; a call from inside the same class skips the proxy. `@Version` or a pessimistic lock. `@TransactionalEventListener` runs after commit by default |
| 10 N+1 | `@EntityGraph`, join fetch or projection; `open-in-view=false`; statistics in tests. Join-fetching a collection breaks paging |

- `@Valid` on inputs. Never bind a request onto an entity.
- Drift: `ddl-auto=validate` with Flyway or Liquibase; never `update` in shared
  environments.
- Tests: slice tests first; Testcontainers for real storage. WebFlux: never block.
