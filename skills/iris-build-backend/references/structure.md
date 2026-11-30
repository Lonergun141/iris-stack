# Structure

Read this when choosing where code goes or whether a new file should exist. The
names are roles. Use the file names and folders the project or stack already uses.

## A capability

```text
<module>/
  public            # optional: contract other modules in the same process call
  models            # where the framework discovers them
  <capability>/
    service         # reads and writes while small
    commands        # only when writes need their own use cases
    queries         # only when reads are complex or reused
    policies        # only for a rule two or more use cases share
    events          # only when others react to committed facts
    handlers        # only to turn an event or input into an owned use case
    delivery        # HTTP, RPC, CLI edge
    contracts       # input and output shapes
    jobs            # async edge
    integrations/<system>
    tests
```

This is a menu, never a scaffold. Create a file only for a current, independent
responsibility.

## Shapes

| Shape | Use when | Not when |
|---|---|---|
| Small: service + tests | One file clearly owns the reads and writes | Several transactions compete in it |
| Transport-aware: + delivery, contracts, jobs | An HTTP, CLI or job edge exists now | There is no delivery edge |
| Mature: commands, queries, policies, events | They change independently | The files would only forward to each other |

## Responsibilities

| Role | Owns | Keep out |
|---|---|---|
| Service | A small capability's use cases | Unrelated features |
| Commands | Writes, transactions, locks, state changes | Read-only shaping |
| Queries | Reads, preloading, pagination, read shapes | Any write |
| Policies | Pure, shared business decisions | Transport checks, provider calls |
| Events | Facts that already happened | External calls |
| Handlers | Turning events or input into an owned use case | The main transaction |
| Delivery | Auth, permission, parsing, response and error mapping | Business rules, writes |
| Contracts | Input and output shapes | Queries, domain state |
| Jobs | Thin entry points that take ids | A second copy of the logic |
| Integrations | One adapter per real external system | Generic helpers, future providers |
| Public | A small contract for other modules | Internals, implementation |
| Models | Stored shape and model-local invariants | Cross-feature workflows |

- A cohesive existing service folder may stay. A folder that holds many unrelated
  features is a technical bucket: extract from it when you touch it.
- The public contract delegates to the owner and holds no implementation. Another
  deployed service uses HTTP or events instead.
- If the framework keeps models in one place, keep them there. Feature ownership
  never justifies changing a model's stored identity.
- Services raise domain errors; delivery maps them to transport errors. Declare
  response shapes; do not return hand-built maps with unchecked keys. Use the
  project's pagination helper.

## From technical buckets to capabilities

```text
services/<feature>   ->   <feature>/service
api/<feature>        ->   <feature>/delivery
tests/<feature>      ->   <feature>/tests
```

Move implementation and tests, update callers and patch targets, delete the old
path. Only for the capability you are actively changing.

## Pragmatic SOLID

| Letter | Apply as | Guard |
|---|---|---|
| S | One owner and reason to change | Do not split cohesive code by line count alone |
| O | Add a real handler without rewriting stable rules | No extension point without current variation |
| L | Interchangeable parts keep behaviour and errors | Only when alternatives exist |
| I | Small public and provider contracts | No broad facades |
| D | Business code depends on owned contracts | No dependency framework for its own sake |

## Tracking, only when the project needs it

An owner map, code owners, a short module README, architecture tests for forbidden
imports, decision records for hard-to-reverse choices, and an allowlist of existing
violations with an owner, a reason, an expiry and a size that may only shrink. CI
should block new or growing debt, not demand a repository-wide cleanup.
