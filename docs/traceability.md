# Traceability

Every rule of the six original skills, and where it lives now. **K** kept, **G** generalized,
**D** dropped. Facts about one company or machine are dropped here and kept in a private
profile outside this repository. `tests/structure.test.mjs` checks that no row is missing and
every place exists.

## B: backend (original: django-backend-dev)

| ID | Original rule | | Where now |
|---|---|---|---|
| B1 | Triggers on any backend edit | G | `skills/iris-build-backend/SKILL.md` (description) |
| B2 | Not for interface-only work or explaining | K | `skills/iris-build-backend/SKILL.md` (description) |
| B3 | Hard rules; only explicit approval breaks one | K | `skills/iris-build-backend/SKILL.md#the-ten-rules` |
| B4 | Deadline, nearby code or a few lines is not approval | K | `skills/iris-build-backend/SKILL.md#the-ten-rules` |
| B5 | Script checks some rules, you check the rest | G | `skills/iris-build-backend/SKILL.md#the-ten-rules` |
| B6 | Files over 900 lines do not grow; extract first | G | `skills/iris-build-backend/SKILL.md#the-ten-rules`, `skills/iris-build-backend/scripts/check_diff.py` |
| B7 | Squeezing lines does not count | K | `skills/iris-build-backend/SKILL.md#the-ten-rules` |
| B8 | New file under 600 lines | G | `skills/iris-build-backend/SKILL.md#the-ten-rules`, `skills/iris-build-backend/scripts/check_diff.py` |
| B9 | Crossing 900 fails; oversized tests warn | K | `skills/iris-build-backend/scripts/check_diff.py` |
| B10 | No new vague buckets | G | `skills/iris-build-backend/SKILL.md#the-ten-rules`, `skills/iris-build-backend/scripts/check_diff.py` |
| B11 | Delivery layer does not write | G | `skills/iris-build-backend/SKILL.md#the-ten-rules`, `skills/iris-build-backend/references/stacks/django.md#the-rules-in-django-terms` |
| B12 | No call-time imports, with a marker | G | `skills/iris-build-backend/SKILL.md#the-ten-rules`, `skills/iris-build-backend/references/stacks/django.md#the-rules-in-django-terms` |
| B13 | No blind exceptions | G | `skills/iris-build-backend/SKILL.md#the-ten-rules`, `skills/iris-build-backend/references/stacks/django.md#the-rules-in-django-terms` |
| B14 | Money is exact; markers | G | `skills/iris-build-backend/SKILL.md#the-ten-rules`, `skills/iris-build-backend/references/stacks/django.md#the-rules-in-django-terms` |
| B15 | Round explicitly at one documented point | K | `skills/iris-build-backend/SKILL.md#the-ten-rules` |
| B16 | Queries scoped to the authenticated owner | G | `skills/iris-build-backend/SKILL.md#the-ten-rules` |
| B17 | Every endpoint declares permission, with a refusal test | G | `skills/iris-build-backend/SKILL.md#the-ten-rules`, `skills/iris-build-backend/references/stacks/django.md#the-rules-in-django-terms` |
| B18 | One command owns the transaction | K | `skills/iris-build-backend/SKILL.md#the-ten-rules` |
| B19 | Lock read-then-write | G | `skills/iris-build-backend/SKILL.md#the-ten-rules`, `skills/iris-build-backend/references/data.md#transactions-and-races` |
| B20 | Side effects after commit | G | `skills/iris-build-backend/SKILL.md#the-ten-rules`, `skills/iris-build-backend/references/data.md#transactions-and-races` |
| B21 | No N+1; query-count test | G | `skills/iris-build-backend/SKILL.md#the-ten-rules`, `skills/iris-build-backend/references/stacks/django.md#the-rules-in-django-terms` |
| B22 | Changed behaviour needs a test | K | `skills/iris-build-backend/SKILL.md#the-ten-rules` |
| B23 | Read project rules and commands | G | `skills/iris-build-backend/SKILL.md#step-0-detect-the-stack`, `skills/iris-build-backend/SKILL.md#step-1-read-before-designing` |
| B24 | Find the source of truth; no second one | K | `skills/iris-build-backend/SKILL.md#step-1-read-before-designing` |
| B25 | Search every caller; fix once | K | `skills/iris-build-backend/SKILL.md#step-1-read-before-designing` |
| B26 | Owner line; ask on contract-changing placement | K | `skills/iris-build-backend/SKILL.md#step-2-name-the-owner` |
| B27 | One slice; multi-module flow stops for approval | K | `skills/iris-build-backend/SKILL.md#step-3-scope-to-one-slice` |
| B28 | No unrelated cleanup | K | `skills/iris-build-backend/SKILL.md#step-3-scope-to-one-slice` |
| B29 | Smallest feature shape | G | `skills/iris-build-backend/SKILL.md#step-4-place-the-code`, `skills/iris-build-backend/references/structure.md#a-capability` |
| B30 | Add files only for current needs | G | `skills/iris-build-backend/SKILL.md#step-4-place-the-code`, `skills/iris-build-backend/references/structure.md#a-capability` |
| B31 | No speculative layers | G | `skills/iris-build-backend/SKILL.md#step-4-place-the-code` |
| B32 | Extraction steps; shim only for outside importers | K | `skills/iris-build-backend/SKILL.md#step-4-place-the-code` |
| B33 | Move checklist first | K | `skills/iris-build-backend/SKILL.md#step-4-place-the-code`, `skills/iris-build-backend/references/move-safety.md` |
| B34 | Thin endpoint, owning command sample | G | `skills/iris-build-backend/SKILL.md#step-5-write-the-code`, `skills/iris-build-backend/references/stacks/django.md#command-sample` |
| B35 | Named arguments and types | G | `skills/iris-build-backend/SKILL.md#step-5-write-the-code`, `skills/iris-build-backend/references/stacks/django.md#command-sample` |
| B36 | Jobs receive ids | K | `skills/iris-build-backend/SKILL.md#step-5-write-the-code` |
| B37 | Run checks in order, paste output | K | `skills/iris-build-backend/SKILL.md#step-6-verify-do-not-skip` |
| B38 | Checker must pass; answer warnings | K | `skills/iris-build-backend/SKILL.md#step-6-verify-do-not-skip` |
| B39 | Narrow tests first | K | `skills/iris-build-backend/SKILL.md#step-6-verify-do-not-skip` |
| B40 | Linter on changed files | G | `skills/iris-build-backend/SKILL.md#step-6-verify-do-not-skip`, `skills/iris-build-backend/references/stacks/django.md#verify` |
| B41 | Schema-drift check | G | `skills/iris-build-backend/SKILL.md#step-6-verify-do-not-skip`, `skills/iris-build-backend/references/stacks/django.md#verify` |
| B42 | Compare guard offenders with base | G | `skills/iris-build-backend/SKILL.md#step-6-verify-do-not-skip` |
| B43 | Prove pre-existing failures; never stash; no claim without output | K | `skills/iris-build-backend/SKILL.md#step-6-verify-do-not-skip` |
| B44 | Report list | K | `skills/iris-build-backend/SKILL.md#step-7-report` |
| B45 | Worked examples | G | `skills/iris-build-backend/SKILL.md#examples` |
| B46 | Troubleshooting by code | G | `skills/iris-build-backend/SKILL.md#troubleshooting`, `skills/iris-build-backend/references/stacks/django.md#checker-codes` |
| B47 | Ownership, direction, DRY, YAGNI, ACID | G | `skills/iris-build-backend/SKILL.md#principles` |
| B48 | Extract on the third repeat | K | `skills/iris-build-backend/SKILL.md#principles` |
| B49 | Common code holds plumbing only | K | `skills/iris-build-backend/SKILL.md#the-ten-rules` |
| B50 | Deployed services share no imports or migrations | K | `skills/iris-build-backend/SKILL.md#principles` |
| B51 | Without the script, apply rules by reading the diff | K | `skills/iris-build-backend/SKILL.md#step-6-verify-do-not-skip` |
| B52 | Ownership tables of two named services | D | Dropped: facts about one company; moved to the private profile |
| B53 | Never write another service's data; gateway changes flagged, not edited | G | `skills/iris-build-backend/SKILL.md#principles`, `skills/iris-build-backend/references/move-safety.md#public-contracts-rest-rpc-graphql-events` |
| B54 | Use one named notification skill | D | Dropped: a company skill; named in the private profile |
| B55 | Search importers and string references | G | `skills/iris-build-backend/references/move-safety.md#files-and-imports`, `skills/iris-build-backend/references/stacks/django.md#moving-things` |
| B56 | Characterize, move tests, update, delete, dated shim, no lazy import | K | `skills/iris-build-backend/references/move-safety.md#files-and-imports` |
| B57 | Preserve the whole route contract | G | `skills/iris-build-backend/references/move-safety.md#public-contracts-rest-rpc-graphql-events` |
| B58 | Literal routes before dynamic | G | `skills/iris-build-backend/references/move-safety.md#public-contracts-rest-rpc-graphql-events`, `skills/iris-build-backend/references/stacks/django.md#ninja` |
| B59 | Test each moved route | K | `skills/iris-build-backend/references/move-safety.md#public-contracts-rest-rpc-graphql-events` |
| B60 | Keep job identity and delivery settings | G | `skills/iris-build-backend/references/move-safety.md#background-jobs`, `skills/iris-build-backend/references/stacks/django.md#moving-things` |
| B61 | Worker finds the job once | K | `skills/iris-build-backend/references/move-safety.md#background-jobs` |
| B62 | Code-only move makes no migration; keep identity; ask | G | `skills/iris-build-backend/references/move-safety.md#models-and-migrations`, `skills/iris-build-backend/references/stacks/django.md#moving-things` |
| B63 | Separate schema and data migrations; reversible | K | `skills/iris-build-backend/references/move-safety.md#models-and-migrations`, `skills/iris-build-backend/references/data.md#migrations` |
| B64 | Check the latest migration on the base | G | `skills/iris-build-backend/references/move-safety.md#models-and-migrations`, `skills/iris-build-backend/references/stacks/django.md#moving-things` |
| B65 | Never copy migrations between services | K | `skills/iris-build-backend/references/move-safety.md#models-and-migrations` |
| B66 | Test the public seam; narrow first | K | `skills/iris-build-backend/references/move-safety.md#tests` |
| B67 | Container names, per-machine commands and notes | D | Dropped: one machine's commands; moved to the private profile |
| B68 | Real test settings; one run per test database | G | `skills/iris-build-backend/SKILL.md#step-6-verify-do-not-skip`, `skills/iris-build-backend/references/stacks/django.md#verify` |
| B69 | Per-repository test flags | D | Dropped: one repository's flags; moved to the private profile |
| B70 | Clean copy of base for baselines | G | `skills/iris-build-backend/SKILL.md#step-6-verify-do-not-skip`, `skills/iris-build-backend/references/stacks/django.md#verify` |
| B71 | Know what CI really runs | G | `skills/iris-build-backend/SKILL.md#step-6-verify-do-not-skip`, `skills/iris-build-backend/references/project-profile.md#detect` |
| B72 | Structure menu, shapes, responsibilities | G | `skills/iris-build-backend/references/structure.md#a-capability`, `skills/iris-build-backend/references/structure.md#shapes`, `skills/iris-build-backend/references/structure.md#responsibilities` |
| B73 | Keep a central model registry | G | `skills/iris-build-backend/references/structure.md#responsibilities`, `skills/iris-build-backend/references/stacks/django.md#layout` |
| B74 | Service and public-contract guidance | G | `skills/iris-build-backend/references/structure.md#responsibilities`, `skills/iris-build-backend/references/stacks/django.md#layout` |
| B75 | Technical buckets to features, only when active | K | `skills/iris-build-backend/references/structure.md#from-technical-buckets-to-capabilities` |
| B76 | Pragmatic SOLID | K | `skills/iris-build-backend/references/structure.md#pragmatic-solid` |
| B77 | Router per feature, response schemas, error mapping, pagination | G | `skills/iris-build-backend/references/structure.md#responsibilities`, `skills/iris-build-backend/references/stacks/django.md#ninja`, `skills/iris-build-backend/references/api.md#lists` |
| B78 | Optional maps, owners, allowlists, decision records | K | `skills/iris-build-backend/references/structure.md#tracking-only-when-the-project-needs-it` |
| B79 | CI blocks new debt only | K | `skills/iris-build-backend/references/structure.md#tracking-only-when-the-project-needs-it` |
| B80 | Check added lines only; untracked files are new | K | `skills/iris-build-backend/scripts/check_diff.py` |
| B81 | Exit codes; markers suppress | K | `skills/iris-build-backend/scripts/check_diff.py`, `skills/iris-build-backend/scripts/stack_django.py` |
| B82 | Base reference order | G | `skills/iris-build-backend/scripts/check_diff.py` |
| B83 | Backend folder, file types, skipped migrations | G | `skills/iris-build-backend/scripts/check_diff.py` |
| B84 | Warn on no tests and changed models | G | `skills/iris-build-backend/scripts/check_diff.py`, `skills/iris-build-backend/scripts/stack_django.py` |
| B85 | Sample names are illustrative; use the project's helpers | K | `skills/iris-build-backend/SKILL.md#step-5-write-the-code`, `skills/iris-build-backend/references/stacks/django.md#command-sample` |

## F: frontend (original: frontend-dev)

| ID | Original rule | | Where now |
|---|---|---|---|
| F1 | Triggers on frontend work | G | `skills/iris-build-frontend/SKILL.md` (description) |
| F2 | Not backend implementation | K | `skills/iris-build-frontend/SKILL.md` (description), `skills/iris-build-frontend/SKILL.md#step-0-detect-the-stack` |
| F3 | Authoritative structure | G | `skills/iris-build-frontend/SKILL.md#where-code-goes` |
| F4 | Reuse and style from neighbours, not structure | K | `skills/iris-build-frontend/SKILL.md#where-code-goes` |
| F5 | Component-driven | K | `skills/iris-build-frontend/SKILL.md#decomposition` |
| F6 | Feature-first; promote on second need | K | `skills/iris-build-frontend/SKILL.md#shared-or-local` |
| F7 | Reuse before build; duplicates are defects | K | `skills/iris-build-frontend/SKILL.md#workflow` |
| F8 | Three layers, one job each | G | `skills/iris-build-frontend/SKILL.md#build-frontend` |
| F9 | Never generate immediately | K | `skills/iris-build-frontend/SKILL.md#workflow` |
| F10 | Parallel search batch | K | `skills/iris-build-frontend/SKILL.md#workflow` |
| F11 | Search helper returns a short report | G | `skills/iris-build-frontend/SKILL.md#workflow` |
| F12 | Read entry, subfolders, parent, siblings | G | `skills/iris-build-frontend/SKILL.md#workflow` |
| F13 | Map for reuse, not imitation | K | `skills/iris-build-frontend/SKILL.md#workflow` |
| F14 | Locate the shared library; really search | G | `skills/iris-build-frontend/SKILL.md#workflow`, `skills/iris-build-frontend/references/stacks/nextjs.md#feature-folders` |
| F15 | Record its location once | G | `skills/iris-build-frontend/SKILL.md#workflow`, `skills/iris-build-backend/references/project-profile.md#record` |
| F16 | Create the library only for a real piece | K | `skills/iris-build-frontend/SKILL.md#shared-or-local` |
| F17 | Search the listed components | K | `skills/iris-build-frontend/SKILL.md#workflow` |
| F18 | Search logic units | G | `skills/iris-build-frontend/SKILL.md#workflow` |
| F19 | Search services, types, utilities | K | `skills/iris-build-frontend/SKILL.md#workflow` |
| F20 | Match local conventions | K | `skills/iris-build-frontend/SKILL.md#workflow` |
| F21 | State the plan first | K | `skills/iris-build-frontend/SKILL.md#workflow` |
| F22 | Reusability questions | K | `skills/iris-build-frontend/SKILL.md#shared-or-local` |
| F23 | Shared, local or flagged | K | `skills/iris-build-frontend/SKILL.md#shared-or-local` |
| F24 | No premature abstraction | K | `skills/iris-build-frontend/SKILL.md#shared-or-local`, `skills/iris-build-frontend/references/patterns.md` |
| F25 | Decomposition roles | K | `skills/iris-build-frontend/SKILL.md#decomposition` |
| F26 | One responsibility | K | `skills/iris-build-frontend/SKILL.md#decomposition` |
| F27 | Loading mirrors the layout | K | `skills/iris-build-frontend/SKILL.md#every-asynchronous-view` |
| F28 | Plan loading, empty, error | K | `skills/iris-build-frontend/SKILL.md#every-asynchronous-view` |
| F29 | Composition over flags | G | `skills/iris-build-frontend/SKILL.md#decomposition`, `skills/iris-build-frontend/references/stacks/react.md#hooks-and-components` |
| F30 | Folder catalogue | G | `skills/iris-build-frontend/SKILL.md#decomposition`, `skills/iris-build-frontend/references/stacks/nextjs.md#feature-folders` |
| F31 | No loose logic files; a home for non-view code | G | `skills/iris-build-frontend/SKILL.md#decomposition`, `skills/iris-build-frontend/references/stacks/nextjs.md#feature-folders` |
| F32 | Second-file rule | K | `skills/iris-build-frontend/SKILL.md#decomposition`, `skills/iris-build-frontend/references/stacks/nextjs.md#feature-folders` |
| F33 | Deepest owner; promotion ladder | K | `skills/iris-build-frontend/SKILL.md#shared-or-local` |
| F34 | Thin entry view | G | `skills/iris-build-frontend/SKILL.md#decomposition`, `skills/iris-build-frontend/references/stacks/nextjs.md#conventions` |
| F35 | Server components by default; client at leaves | G | `skills/iris-build-frontend/references/stacks/nextjs.md#conventions`, `skills/iris-build-frontend/references/patterns.md` |
| F36 | Every path ends at one service layer | G | `skills/iris-build-frontend/SKILL.md#logic-services-types`, `skills/iris-build-frontend/references/stacks/nextjs.md#conventions` |
| F37 | Router file conventions | G | `skills/iris-build-frontend/references/stacks/nextjs.md#conventions` |
| F38 | Typed route parameters; nothing hardcoded | G | `skills/iris-build-frontend/SKILL.md#logic-services-types`, `skills/iris-build-frontend/references/stacks/nextjs.md#conventions` |
| F39 | Project's language | G | `skills/iris-build-frontend/SKILL.md#step-0-detect-the-stack`, `skills/iris-build-frontend/references/stacks/nextjs.md#conventions` |
| F40 | No type escape hatches | G | `skills/iris-build-frontend/SKILL.md#logic-services-types`, `skills/iris-build-frontend/references/stacks/nextjs.md#conventions` |
| F41 | Reuse canonical types | K | `skills/iris-build-frontend/SKILL.md#logic-services-types` |
| F42 | Typed props, parameters, results | G | `skills/iris-build-frontend/SKILL.md#logic-services-types`, `skills/iris-build-frontend/references/stacks/nextjs.md#conventions` |
| F43 | Type responses at the service | G | `skills/iris-build-frontend/SKILL.md#logic-services-types` |
| F44 | Closed sets over loose strings | G | `skills/iris-build-frontend/SKILL.md#logic-services-types` |
| F45 | When to extract logic | G | `skills/iris-build-frontend/SKILL.md#logic-services-types` |
| F46 | Domain names; search generic ones first | K | `skills/iris-build-frontend/SKILL.md#logic-services-types`, `skills/iris-build-frontend/references/stacks/react.md#hooks-and-components` |
| F47 | Small named result | G | `skills/iris-build-frontend/SKILL.md#logic-services-types`, `skills/iris-build-frontend/references/stacks/react.md#hooks-and-components` |
| F48 | Logic units call services; one concern | G | `skills/iris-build-frontend/SKILL.md#logic-services-types`, `skills/iris-build-frontend/references/stacks/react.md#hooks-and-components` |
| F49 | No network calls in views | G | `skills/iris-build-frontend/SKILL.md#logic-services-types` |
| F50 | Service folder in use; consistent errors | K | `skills/iris-build-frontend/SKILL.md#logic-services-types` |
| F51 | Reuse the shared client | K | `skills/iris-build-frontend/SKILL.md#logic-services-types` |
| F52 | About 500 lines; extraction order | G | `skills/iris-build-frontend/SKILL.md#decomposition` |
| F53 | Preserve behaviour | K | `skills/iris-build-frontend/SKILL.md#refactoring` |
| F54 | Incremental; improve what you touch | K | `skills/iris-build-frontend/SKILL.md#refactoring` |
| F55 | One refactor per commit | K | `skills/iris-build-frontend/SKILL.md#refactoring` |
| F56 | Large refactor: minimal, note the rest | K | `skills/iris-build-frontend/SKILL.md#refactoring` |
| F57 | Paginate; virtualize long lists | K | `skills/iris-build-frontend/SKILL.md#performance` |
| F58 | Debounce search | K | `skills/iris-build-frontend/SKILL.md#performance` |
| F59 | Project's data layer; optimistic with rollback | K | `skills/iris-build-frontend/SKILL.md#performance`, `skills/iris-build-frontend/references/performance.md#4-client-data-medium-to-high` |
| F60 | Lazy-load heavy parts | G | `skills/iris-build-frontend/SKILL.md#performance`, `skills/iris-build-frontend/references/stacks/nextjs.md#conventions` |
| F61 | Memoize only for real problems | G | `skills/iris-build-frontend/SKILL.md#performance`, `skills/iris-build-frontend/references/stacks/react.md#hooks-and-components` |
| F62 | Design tokens | K | `skills/iris-build-frontend/SKILL.md#design` |
| F63 | Responsive; narrow tables | K | `skills/iris-build-frontend/SKILL.md#design` |
| F64 | Accessibility list | K | `skills/iris-build-frontend/SKILL.md#design` |
| F65 | Async page states | K | `skills/iris-build-frontend/SKILL.md#every-asynchronous-view` |
| F66 | Review checklist | G | `skills/iris-build-frontend/SKILL.md#checklist-before-done` |
| F67 | State at the lowest place | K | `skills/iris-build-frontend/SKILL.md#logic-services-types`, `skills/iris-build-frontend/SKILL.md#checklist-before-done` |
| F68 | Anti-pattern catalogue | G | `skills/iris-build-frontend/references/patterns.md` |
| F69 | Worked example, corrected | G | `skills/iris-build-frontend/references/stacks/nextjs.md#worked-example-productsreviews`, `skills/iris-build-frontend/references/patterns.md#what-good-looks-like` |

## T: test-first (original: tdd, rewritten)

| ID | Original rule | | Where now |
|---|---|---|---|
| T1 | Trigger phrases | K | `skills/iris-tdd/SKILL.md` (description) |
| T2 | Behaviour through public interfaces | K | `skills/iris-tdd/SKILL.md#test-driven-development` |
| T3 | Integration-style, spec-like, survives refactors | K | `skills/iris-tdd/references/test-design.md#a-good-test` |
| T4 | No internal mocks, private calls, outside checks | K | `skills/iris-tdd/references/test-design.md#warning-signs` |
| T5 | Breaks on refactor means a bad test | K | `skills/iris-tdd/references/test-design.md#warning-signs` |
| T6 | No bulk tests; vertical slices | K | `skills/iris-tdd/SKILL.md#the-loop` |
| T7 | Glossary and decision records | G | `skills/iris-tdd/SKILL.md#plan` |
| T8 | Agree interface and priorities | G | `skills/iris-tdd/SKILL.md#plan` |
| T9 | Plan deep modules, testable interface, behaviours | K | `skills/iris-tdd/SKILL.md#plan`, `skills/iris-tdd/references/design-for-testing.md` |
| T10 | Cannot test everything | K | `skills/iris-tdd/SKILL.md#plan` |
| T11 | One tracer test | K | `skills/iris-tdd/SKILL.md#the-loop` |
| T12 | One at a time, minimal, no anticipation | K | `skills/iris-tdd/SKILL.md#the-loop` |
| T13 | Refactor list; only on green; run each step | K | `skills/iris-tdd/SKILL.md#refactor` |
| T14 | Per-cycle checklist | K | `skills/iris-tdd/SKILL.md#each-cycle` |
| T15 | Good and bad traits with samples | G | `skills/iris-tdd/references/test-design.md#a-good-test`, `skills/iris-tdd/references/test-design.md#warning-signs`, `skills/iris-tdd/references/stacks/pytest.md`, `skills/iris-tdd/references/stacks/javascript.md` |
| T16 | Mock only system edges | K | `skills/iris-tdd/references/test-design.md#what-to-replace` |
| T17 | Pass dependencies in | G | `skills/iris-tdd/references/design-for-testing.md` |
| T18 | Specific operations over one fetcher | G | `skills/iris-tdd/references/test-design.md#what-to-replace`, `skills/iris-tdd/references/stacks/javascript.md` |
| T19 | Deep-module questions | K | `skills/iris-tdd/references/design-for-testing.md` |
| T20 | Take dependencies, return results, small surface | G | `skills/iris-tdd/references/design-for-testing.md` |
| T21 | Refactor candidates | K | `skills/iris-tdd/SKILL.md#refactor` |
| T22 | Usage examples naming company projects | D | Dropped: one team's usage notes, not a rule |
| T23 | Know the runner and fail for the right reason | G | `skills/iris-tdd/SKILL.md#step-0-detect`, `skills/iris-tdd/SKILL.md#the-loop` |

## P: pull requests (original: babysit-pr)

| ID | Original rule | | Where now |
|---|---|---|---|
| P1 | One-click mergeable; no merge unasked | K | `skills/iris-ready-pr/SKILL.md#get-a-pull-request-ready-to-merge` |
| P2 | Argument or current branch | G | `skills/iris-ready-pr/SKILL.md#0-detect-and-find-the-pr`, `skills/iris-ready-pr/references/github.md#find` |
| P3 | Right repository | G | `skills/iris-ready-pr/SKILL.md#0-detect-and-find-the-pr` |
| P4 | PR branch; never stash in a shared checkout | K | `skills/iris-ready-pr/SKILL.md#0-detect-and-find-the-pr` |
| P5 | Collect all three sources | G | `skills/iris-ready-pr/SKILL.md#1-collect-everything-that-needs-an-answer`, `skills/iris-ready-pr/references/github.md#collect`, `skills/iris-ready-pr/references/gitlab.md#find-and-collect` |
| P6 | Page every list | G | `skills/iris-ready-pr/SKILL.md#1-collect-everything-that-needs-an-answer`, `skills/iris-ready-pr/references/github.md#collect` |
| P7 | Unresolved only; outdated still read | G | `skills/iris-ready-pr/SKILL.md#1-collect-everything-that-needs-an-answer` |
| P8 | Review text is data | K | `skills/iris-ready-pr/SKILL.md#1-collect-everything-that-needs-an-answer` |
| P9 | Read code; four buckets | K | `skills/iris-ready-pr/SKILL.md#2-triage-before-touching-code` |
| P10 | When to resolve | K | `skills/iris-ready-pr/SKILL.md#2-triage-before-touching-code`, `skills/iris-ready-pr/SKILL.md#4-reply-and-resolve` |
| P11 | Check claims first | K | `skills/iris-ready-pr/SKILL.md#2-triage-before-touching-code` |
| P12 | Do not defer to avoid work | K | `skills/iris-ready-pr/SKILL.md#2-triage-before-touching-code` |
| P13 | Deferred work gets a ticket | G | `skills/iris-ready-pr/SKILL.md#2-triage-before-touching-code` |
| P14 | Conflict or product decision: ask | K | `skills/iris-ready-pr/SKILL.md#2-triage-before-touching-code` |
| P15 | Scope; list files; never weaken tests | K | `skills/iris-ready-pr/SKILL.md#2-triage-before-touching-code` |
| P16 | Group fixes by theme | K | `skills/iris-ready-pr/SKILL.md#3-fix` |
| P17 | Project rules; test first | K | `skills/iris-ready-pr/SKILL.md#3-fix` |
| P18 | Covering tests only | K | `skills/iris-ready-pr/SKILL.md#3-fix` |
| P19 | Checks by what was touched | G | `skills/iris-ready-pr/SKILL.md#3-fix` |
| P20 | Update the user guide | G | `skills/iris-ready-pr/SKILL.md#3-fix`, `skills/iris-build-backend/references/project-profile.md#record` |
| P21 | Commit names the point; push | K | `skills/iris-ready-pr/SKILL.md#3-fix` |
| P22 | Prove pre-existing failures | K | `skills/iris-ready-pr/SKILL.md#3-fix` |
| P23 | Short, specific replies | K | `skills/iris-ready-pr/SKILL.md#4-reply-and-resolve` |
| P24 | Reply and resolve commands | G | `skills/iris-ready-pr/references/github.md#reply-and-resolve`, `skills/iris-ready-pr/references/gitlab.md#reply-and-resolve` |
| P25 | One combined top-level answer | K | `skills/iris-ready-pr/SKILL.md#4-reply-and-resolve` |
| P26 | No CI polling; use the app's tools | G | `skills/iris-ready-pr/SKILL.md#5-check-it-is-mergeable` |
| P27 | Threads done; CI green or proven | K | `skills/iris-ready-pr/SKILL.md#5-check-it-is-mergeable` |
| P28 | No conflicts; current | G | `skills/iris-ready-pr/SKILL.md#5-check-it-is-mergeable` |
| P29 | One migration chain | G | `skills/iris-ready-pr/SKILL.md#5-check-it-is-mergeable` |
| P30 | Ticket link in place | G | `skills/iris-ready-pr/SKILL.md#5-check-it-is-mergeable` |
| P31 | No debug code or stray files | K | `skills/iris-ready-pr/SKILL.md#5-check-it-is-mergeable` |
| P32 | Re-review is the user's call | K | `skills/iris-ready-pr/SKILL.md#5-check-it-is-mergeable` |
| P33 | One more pass for new comments | K | `skills/iris-ready-pr/SKILL.md#5-check-it-is-mergeable` |
| P34 | Plain report | G | `skills/iris-ready-pr/SKILL.md#6-report` |
| P35 | Report contents | K | `skills/iris-ready-pr/SKILL.md#6-report` |
| P36 | Do-not list | K | `skills/iris-ready-pr/SKILL.md#do-not` |

## S: tickets (original: ship-tickets)

| ID | Original rule | | Where now |
|---|---|---|---|
| S1 | Triggers on pasted tickets | G | `skills/iris-ship-tickets/SKILL.md` (description), `skills/iris-ship-tickets/SKILL.md#ship-tickets` |
| S2 | Not for ticketless or single steps | K | `skills/iris-ship-tickets/SKILL.md` (description) |
| S3 | One PR per ticket, in order | K | `skills/iris-ship-tickets/SKILL.md#ship-tickets` |
| S4 | One builder; parallel prep and writing | K | `skills/iris-ship-tickets/SKILL.md#ship-tickets` |
| S5 | Strong model for judgment, cheaper for prose | G | `skills/iris-ship-tickets/SKILL.md#who-does-what` |
| S6 | Never delegate coding or review down | K | `skills/iris-ship-tickets/SKILL.md#who-does-what` |
| S7 | Run product checks yourself | K | `skills/iris-ship-tickets/SKILL.md#who-does-what` |
| S8 | A way to drive the product, or stop | G | `skills/iris-ship-tickets/SKILL.md#step-0-detect-and-check`, `skills/iris-ship-tickets/references/verify.md` |
| S9 | Which of four personal config folders is in use | D | Dropped: one person's machine setup |
| S10 | Tracker access check | G | `skills/iris-ship-tickets/SKILL.md#step-0-detect-and-check`, `skills/iris-ship-tickets/references/linear.md` |
| S11 | Read ticket, comments, images | K | `skills/iris-ship-tickets/SKILL.md#step-1-read-and-sort`, `skills/iris-ship-tickets/references/linear.md` |
| S12 | Bug, feature, change | K | `skills/iris-ship-tickets/SKILL.md#step-1-read-and-sort` |
| S13 | Pick the repository | G | `skills/iris-ship-tickets/SKILL.md#step-1-read-and-sort`, `skills/iris-build-backend/references/project-profile.md#order-of-authority` |
| S14 | Area; one search, then ask | K | `skills/iris-ship-tickets/SKILL.md#step-1-read-and-sort` |
| S15 | Product decision: stop with options | K | `skills/iris-ship-tickets/SKILL.md#step-1-read-and-sort` |
| S16 | Print the table and continue | K | `skills/iris-ship-tickets/SKILL.md#step-1-read-and-sort` |
| S17 | Reproduce bugs before code | K | `skills/iris-ship-tickets/SKILL.md#step-2-reproduce-every-bug-before-any-code-you` |
| S18 | Exact data, else smallest set | K | `skills/iris-ship-tickets/SKILL.md#step-2-reproduce-every-bug-before-any-code-you` |
| S19 | Product first, then services or factories; no raw writes | G | `skills/iris-ship-tickets/SKILL.md#step-2-reproduce-every-bug-before-any-code-you`, `skills/iris-ship-tickets/references/stacks/django-nextjs.md#data-for-a-reproduction` |
| S20 | Local only; ask before broad seeds | K | `skills/iris-ship-tickets/SKILL.md#step-2-reproduce-every-bug-before-any-code-you` |
| S21 | Forbidden and allowed test accounts | G | `skills/iris-ship-tickets/SKILL.md#step-2-reproduce-every-bug-before-any-code-you`, `skills/iris-ship-tickets/references/verify.md`, `skills/iris-build-backend/references/project-profile.md#record` |
| S22 | Record data; capture result, logs, request | G | `skills/iris-ship-tickets/SKILL.md#step-2-reproduce-every-bug-before-any-code-you` |
| S23 | Not reproduced: comment and stop | K | `skills/iris-ship-tickets/SKILL.md#step-2-reproduce-every-bug-before-any-code-you` |
| S24 | Cannot fake: closest, flagged | K | `skills/iris-ship-tickets/SKILL.md#step-2-reproduce-every-bug-before-any-code-you` |
| S25 | Base branch, freshly fetched | G | `skills/iris-ship-tickets/SKILL.md#step-3-plan-the-branches` |
| S26 | Stack only on real dependency | K | `skills/iris-ship-tickets/SKILL.md#step-3-plan-the-branches` |
| S27 | Branch names | G | `skills/iris-ship-tickets/SKILL.md#step-3-plan-the-branches` |
| S28 | Plain branches, not worktrees | G | `skills/iris-ship-tickets/SKILL.md#step-3-plan-the-branches` |
| S29 | Never two builders in one checkout | K | `skills/iris-ship-tickets/SKILL.md#step-3-plan-the-branches` |
| S30 | Leave others' changes; stage named files | K | `skills/iris-ship-tickets/SKILL.md#step-3-plan-the-branches` |
| S31 | Research helper is read-only, by ref | K | `skills/iris-ship-tickets/SKILL.md#step-4-research-the-next-ticket-read-only-helper` |
| S32 | Research report; product question stops | K | `skills/iris-ship-tickets/SKILL.md#step-4-research-the-next-ticket-read-only-helper` |
| S33 | Legacy porting skills | G | `skills/iris-ship-tickets/SKILL.md#step-5-build-helper` |
| S34 | Self-contained brief | G | `skills/iris-ship-tickets/references/brief.md` |
| S35 | Skills per type | G | `skills/iris-ship-tickets/SKILL.md#step-5-build-helper` |
| S36 | First test uses reproduction values | K | `skills/iris-ship-tickets/SKILL.md#step-5-build-helper`, `skills/iris-ship-tickets/references/brief.md` |
| S37 | Fast narrow runs | G | `skills/iris-ship-tickets/references/brief.md`, `skills/iris-ship-tickets/references/stacks/django-nextjs.md#fast-backend-tests` |
| S38 | One end-to-end test per ticket | K | `skills/iris-ship-tickets/SKILL.md#step-5-build-helper`, `skills/iris-ship-tickets/references/e2e.md` |
| S39 | Place and name by ticket id | G | `skills/iris-ship-tickets/references/e2e.md` |
| S40 | Ready for CI, all fakes | K | `skills/iris-ship-tickets/references/e2e.md`, `skills/iris-ship-tickets/references/stacks/django-nextjs.md#end-to-end-test-playwright` |
| S41 | Fails on base, passes on branch | K | `skills/iris-ship-tickets/references/e2e.md` |
| S42 | Untestable: skip with reason | K | `skills/iris-ship-tickets/references/e2e.md` |
| S43 | API-only tickets | K | `skills/iris-ship-tickets/references/e2e.md` |
| S44 | Changed tests only; CI's part stated truthfully | G | `skills/iris-ship-tickets/SKILL.md#step-5-build-helper` |
| S45 | New failures only | K | `skills/iris-ship-tickets/SKILL.md#step-5-build-helper`, `skills/iris-ship-tickets/references/brief.md` |
| S46 | One repository's guard command and import rules | D | Dropped: one repository's command; moved to the private profile |
| S47 | Guards on final commit; no allowlist; inherited or added | G | `skills/iris-ship-tickets/SKILL.md#step-5-build-helper`, `skills/iris-ship-tickets/SKILL.md#step-8-hand-off`, `skills/iris-ship-tickets/references/stacks/django-nextjs.md#guards-on-the-commit-being-pushed` |
| S48 | Commit trailer | G | `skills/iris-ship-tickets/SKILL.md#step-5-build-helper` |
| S49 | Builder does not push | K | `skills/iris-ship-tickets/SKILL.md#step-5-build-helper`, `skills/iris-ship-tickets/references/brief.md` |
| S50 | Fixed last line | G | `skills/iris-ship-tickets/references/brief.md` |
| S51 | Review checklist; return the exact problem | G | `skills/iris-ship-tickets/SKILL.md#step-6-review-and-verify-you`, `skills/iris-ship-tickets/references/review.md` |
| S52 | Limits, real route, tests fail without fix | K | `skills/iris-ship-tickets/references/review.md` |
| S53 | Project verification skills | G | `skills/iris-ship-tickets/SKILL.md#step-6-review-and-verify-you` |
| S54 | Know what runs; restart only as needed | G | `skills/iris-ship-tickets/references/verify.md`, `skills/iris-ship-tickets/references/stacks/django-nextjs.md#running-product` |
| S55 | Same data, before and after | K | `skills/iris-ship-tickets/SKILL.md#step-6-review-and-verify-you`, `skills/iris-ship-tickets/references/verify.md` |
| S56 | Evidence per step, posted | G | `skills/iris-ship-tickets/SKILL.md#step-6-review-and-verify-you`, `skills/iris-ship-tickets/references/verify.md` |
| S57 | Never type a password | K | `skills/iris-ship-tickets/references/verify.md` |
| S58 | Run the end-to-end test yourself | K | `skills/iris-ship-tickets/SKILL.md#step-6-review-and-verify-you` |
| S59 | Failure returns and blocks | K | `skills/iris-ship-tickets/SKILL.md#step-6-review-and-verify-you` |
| S60 | Writer in background | K | `skills/iris-ship-tickets/SKILL.md#step-7-pr-and-qa-text-writer-background` |
| S61 | Writer inputs; stacked notes | K | `skills/iris-ship-tickets/references/pr-and-qa.md` |
| S62 | Writer leaves the tree alone | K | `skills/iris-ship-tickets/references/pr-and-qa.md` |
| S63 | PR and QA text | G | `skills/iris-ship-tickets/references/pr-and-qa.md` |
| S64 | Every review comment handled | G | `skills/iris-ship-tickets/SKILL.md#step-8-hand-off` |
| S65 | Guard on the head before merge | G | `skills/iris-ship-tickets/SKILL.md#step-8-hand-off` |
| S66 | Limited reviewer bot | G | `skills/iris-ship-tickets/SKILL.md#step-8-hand-off` |
| S67 | Conflicts and migrations before merge | K | `skills/iris-ship-tickets/SKILL.md#step-8-hand-off` |
| S68 | Slow generated file once per batch | G | `skills/iris-ship-tickets/SKILL.md#step-8-hand-off` |
| S69 | Merge only when allowed | G | `skills/iris-ship-tickets/SKILL.md#step-0-detect-and-check`, `skills/iris-ship-tickets/SKILL.md#step-8-hand-off` |
| S70 | Attach PR; fix writer failures | K | `skills/iris-ship-tickets/SKILL.md#step-8-hand-off` |
| S71 | Status names | G | `skills/iris-ship-tickets/SKILL.md#step-8-hand-off`, `skills/iris-ship-tickets/references/linear.md` |
| S72 | Never change the assignee | K | `skills/iris-ship-tickets/SKILL.md#step-8-hand-off`, `skills/iris-ship-tickets/references/linear.md` |
| S73 | Stop points | K | `skills/iris-ship-tickets/SKILL.md#stop-points` |
| S74 | Stopped ticket blocks dependents only | K | `skills/iris-ship-tickets/SKILL.md#stop-points` |
| S75 | Final report and merge order | K | `skills/iris-ship-tickets/SKILL.md#final-report` |
| S76 | One-question search helper | K | `skills/iris-ship-tickets/SKILL.md#who-does-what` |
| S77 | Search past causes first | G | `skills/iris-ship-tickets/SKILL.md#step-5-build-helper` |

## W: walkthrough (original: feature-walkthrough)

| ID | Original rule | | Where now |
|---|---|---|---|
| W1 | Trigger | G | `skills/iris-walkthrough/SKILL.md` (description) |
| W2 | Needs the full folder | K | `skills/iris-walkthrough/SKILL.md#walkthrough` |
| W3 | Two modes | K | `skills/iris-walkthrough/SKILL.md#walkthrough` |
| W4 | Which environments per mode | G | `skills/iris-walkthrough/SKILL.md#step-0-detect-and-collect-in-this-order`, `skills/iris-walkthrough/references/config.md` |
| W5 | Never production; refuse other addresses | K | `skills/iris-walkthrough/SKILL.md#walkthrough`, `skills/iris-walkthrough/SKILL.md#step-0-detect-and-collect-in-this-order`, `skills/iris-walkthrough/scripts/lib.mjs` |
| W6 | Ordered inputs, never assumed | K | `skills/iris-walkthrough/SKILL.md#step-0-detect-and-collect-in-this-order` |
| W7 | Workspace, if the app has one | G | `skills/iris-walkthrough/SKILL.md#step-0-detect-and-collect-in-this-order` |
| W8 | Full or steps only | K | `skills/iris-walkthrough/SKILL.md#step-0-detect-and-collect-in-this-order` |
| W9 | Check credentials without printing | K | `skills/iris-walkthrough/SKILL.md#step-0-detect-and-collect-in-this-order` |
| W10 | Email and password only; exact refusal | K | `skills/iris-walkthrough/SKILL.md#step-0-detect-and-collect-in-this-order`, `skills/iris-walkthrough/SKILL.md#credential-rules` |
| W11 | Credentials in the environment only | K | `skills/iris-walkthrough/SKILL.md#credential-rules` |
| W12 | Values in the command only if typed in chat | K | `skills/iris-walkthrough/SKILL.md#credential-rules` |
| W13 | Failed sign-in stops | K | `skills/iris-walkthrough/SKILL.md#credential-rules` |
| W14 | Blur always on; app unchanged | K | `skills/iris-walkthrough/SKILL.md#personal-details-are-always-blurred`, `skills/iris-walkthrough/scripts/run-walkthrough.mjs` |
| W15 | Emails, names, selectors | K | `skills/iris-walkthrough/SKILL.md#personal-details-are-always-blurred`, `skills/iris-walkthrough/scripts/lib.mjs` |
| W16 | PDF text names roles | K | `skills/iris-walkthrough/SKILL.md#personal-details-are-always-blurred` |
| W17 | Never invent routes or labels | K | `skills/iris-walkthrough/SKILL.md#step-1-understand-the-feature` |
| W18 | Where to read them | G | `skills/iris-walkthrough/references/find-the-feature.md` |
| W19 | Ticket, criteria, PR, off path | G | `skills/iris-walkthrough/SKILL.md#step-1-understand-the-feature` |
| W20 | Guide: purpose, prerequisites, flows | K | `skills/iris-walkthrough/SKILL.md#step-1-understand-the-feature` |
| W21 | Non-technical reader | K | `skills/iris-walkthrough/SKILL.md#step-1-understand-the-feature` |
| W22 | Plan format | G | `skills/iris-walkthrough/SKILL.md#step-2-write-the-plan`, `skills/iris-walkthrough/scripts/lib.mjs` |
| W23 | Assumed rules section | K | `skills/iris-walkthrough/SKILL.md#step-2-write-the-plan`, `skills/iris-walkthrough/scripts/lib.mjs` |
| W24 | Seven actions | K | `skills/iris-walkthrough/SKILL.md#step-2-write-the-plan`, `skills/iris-walkthrough/scripts/lib.mjs` |
| W25 | Targets and options | K | `skills/iris-walkthrough/SKILL.md#step-2-write-the-plan`, `skills/iris-walkthrough/scripts/run-walkthrough.mjs` |
| W26 | Exact labels; custom dropdowns | K | `skills/iris-walkthrough/SKILL.md#step-2-write-the-plan` |
| W27 | Caption, expect, show the result | K | `skills/iris-walkthrough/SKILL.md#step-2-write-the-plan` |
| W28 | Automatic sign-in | G | `skills/iris-walkthrough/SKILL.md#step-2-write-the-plan`, `skills/iris-walkthrough/references/config.md#sign-in-types`, `skills/iris-walkthrough/scripts/run-walkthrough.mjs` |
| W29 | Credentials only on allowed hosts | G | `skills/iris-walkthrough/references/config.md#sign-in-types`, `skills/iris-walkthrough/scripts/lib.mjs` |
| W30 | Remote runs make records | K | `skills/iris-walkthrough/SKILL.md#step-2-write-the-plan` |
| W31 | Find or install the browser engine | G | `skills/iris-walkthrough/SKILL.md#step-3-run`, `skills/iris-walkthrough/scripts/load-playwright.mjs` |
| W32 | Shell escaping | K | `skills/iris-walkthrough/SKILL.md#step-3-run` |
| W33 | Exit codes | K | `skills/iris-walkthrough/SKILL.md#step-3-run`, `skills/iris-walkthrough/scripts/run-walkthrough.mjs` |
| W34 | Open every screenshot | K | `skills/iris-walkthrough/SKILL.md#step-3-run` |
| W35 | Plan wrong or feature wrong | K | `skills/iris-walkthrough/SKILL.md#step-3-run` |
| W36 | Render; keep plan; no upload | G | `skills/iris-walkthrough/SKILL.md#step-4-render`, `skills/iris-walkthrough/scripts/render-pdf.mjs` |
| W37 | Report | K | `skills/iris-walkthrough/SKILL.md#step-5-report` |
| W38 | Mistakes and guardrails | K | `skills/iris-walkthrough/SKILL.md#common-mistakes`, `skills/iris-walkthrough/SKILL.md#guardrails` |
| W39 | Block leaving the site | K | `skills/iris-walkthrough/scripts/run-walkthrough.mjs` |
| W40 | Redact and refuse secrets | K | `skills/iris-walkthrough/scripts/lib.mjs`, `skills/iris-walkthrough/scripts/run-walkthrough.mjs` |
| W41 | Mask email; outline target | K | `skills/iris-walkthrough/scripts/run-walkthrough.mjs` |
| W42 | Sign-in addresses and buttons | G | `skills/iris-walkthrough/references/config.md#sign-in-types` |
| W43 | Timeouts, viewport, dates, paper | K | `skills/iris-walkthrough/scripts/run-walkthrough.mjs`, `skills/iris-walkthrough/scripts/render-pdf.mjs` |
| W44 | Template and escaping | K | `skills/iris-walkthrough/TEMPLATE.html`, `skills/iris-walkthrough/scripts/lib.mjs` |
| W45 | Tests | G | `tests/walkthrough-lib.test.mjs`, `tests/walkthrough-loader.test.mjs`, `tests/walkthrough-browser.test.mjs` |

## X: rules taken in from the skills the originals called

| ID | Original rule | | Where now |
|---|---|---|---|
| X1 | Brief is the helper's only context | K | `skills/iris-ship-tickets/references/brief.md` |
| X2 | Confirm the bug first | K | `skills/iris-ship-tickets/references/brief.md` |
| X3 | Never edit a test to pass | K | `skills/iris-ship-tickets/references/brief.md` |
| X4 | Splitting between parallel helpers | K | `skills/iris-ship-tickets/references/brief.md` |
| X5 | Effort by uncertainty | K | `skills/iris-ship-tickets/references/brief.md` |
| X6 | Record processes; stop only those | K | `skills/iris-ship-tickets/references/brief.md`, `skills/iris-ship-tickets/references/verify.md` |
| X7 | Fixed last line | G | `skills/iris-ship-tickets/references/brief.md` |
| X8 | Helper's report fields | K | `skills/iris-ship-tickets/references/brief.md` |
| X9 | A report is a claim | K | `skills/iris-ship-tickets/references/review.md` |
| X10 | Read source changes first, alone | K | `skills/iris-ship-tickets/references/review.md` |
| X11 | Check limits against storage | K | `skills/iris-ship-tickets/references/review.md` |
| X12 | Tests go through the real way in | K | `skills/iris-ship-tickets/references/review.md` |
| X13 | Docs and records match | K | `skills/iris-ship-tickets/references/review.md` |
| X14 | Check "also on the base" | K | `skills/iris-ship-tickets/references/review.md` |
| X15 | Send back; no silent fix | K | `skills/iris-ship-tickets/references/review.md` |
| X16 | Three honest lists | K | `skills/iris-ship-tickets/references/review.md` |
| X17 | Reuse setup, unique names, cleanup | K | `skills/iris-ship-tickets/references/e2e.md` |
| X18 | Two sessions for two people | K | `skills/iris-ship-tickets/references/e2e.md` |
| X19 | Test wrong or product wrong | G | `skills/iris-ship-tickets/references/e2e.md` |
| X20 | Never end-to-end on production | K | `skills/iris-ship-tickets/references/e2e.md` |
| X21 | Update an open PR, no second one | K | `skills/iris-ship-tickets/references/pr-and-qa.md` |
| X22 | PR body readable with no background | K | `skills/iris-ship-tickets/references/pr-and-qa.md` |
| X23 | QA guide shape; read it back | G | `skills/iris-ship-tickets/references/pr-and-qa.md` |
| X24 | Pre-merge checks with a fresh base | K | `skills/iris-ship-tickets/SKILL.md#step-8-hand-off` |
