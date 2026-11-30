# Shared code

Read this before code is used by a second feature, module or service. The project's own
layout and owner files win.

## Which kind is it?

| Kind | Example | Home |
|---|---|---|
| Business rule | who may approve, how a fee is worked out | The feature that owns it, called through its public contract |
| Domain value | money, date range, email address | The module that owns the idea, or a small named package such as `money` |
| Plumbing | logging, mail transport, storage, clock, database session | The project's infrastructure area, one named module each |
| Framework glue | base settings, middleware, error mapping | Where the framework looks for it |
| Provider adapter | payment, maps, text messages | `integrations/<system>` in its one user; moves to infrastructure when a second feature needs it |
| Test support | builders, fakes, fixtures | Beside the tests, at the closest folder that serves them all |
| Contract between services | API schema, event shape | Its owning service, published and versioned |

Only looks alike? It stays local. Two rules that can change for different reasons are two
rules.

## When to share

1. Search for it first. Most shared code is already there.
2. One user: keep it in the feature.
3. Two: copying is allowed for a few simple lines. A rule that must never disagree (money,
   permission, legal) is shared at once, through its owner.
4. Three real repeats of the same meaning: extract, shaped by all three.

## Layout

```text
<backend root>/
  <module>/
    public              # the only door for other modules
    <capability>/...    # private
  <infrastructure>/     # the project's own name for it
    mail/  storage/  clock/  messaging/     # one purpose each, named for it
```

- Create only what exists today. No new `utils`, `helpers`, `shared`, `common`, `misc` or
  `manager`.
- The project already has one? Plumbing may go in, in a file named for its purpose. Business
  rules may not; move one out when you touch it.
- Cannot name it without "and", "helper" or "common"? It is more than one thing.

## Direction

```text
delivery -> feature -> another feature's public contract
                \-> infrastructure -> nothing in the domain
```

- Infrastructure never imports a feature.
- Two features never import each other. Move the shared rule to its real owner, pass the
  value in, or publish an event.
- Nobody imports another feature's internals, models included, unless the project allows it.
- Services share contracts, not code. A shared library between services holds plumbing only,
  has a version, and must not force them to release together.

## Ownership

- Every shared module has one owner: a line in its README or docstring, and the project's code
  owners file where there is one.
- The owner keeps the contract small, tested and documented. Others propose changes; they do
  not work around it.
- No owner to be found: name the likely one in the report and ask. Do not adopt it silently.

## A good shared module

- One purpose, few entry points, named for what it does.
- Takes values and dependencies; reads no request, user, tenant or global setting by itself.
- No hidden effects. Errors are its own, and documented.
- No options that only one caller uses.
- Tested through its entry points, without any caller.

## Changing one

1. List every caller, text references and other repositories included.
2. Addition with today's behaviour as the default: safe. Anything else is breaking.
3. Breaking: move all callers in the same change, or add the new form, move callers, remove
   the old. Give the old one a removal condition.
4. Run the callers' tests, not only its own. Prove what worked before gives the same result.
5. A flag for one caller means that caller needs its own code.

## Splitting or removing a bucket

Inventory what is in it and who calls each piece. Move one piece to its owner per change, with
its tests. Delete what nobody calls. Never sort the whole bucket in one go.

## Report

Say what you reused, what you shared and why now, its owner, its callers, and what you left
duplicated on purpose.
