# State machines

Read this when a record moves through statuses: orders, approvals, payments, imports,
subscriptions, jobs. Use the project's own pattern or library if it has one.

## Do you need one?

| Situation | Use |
|---|---|
| Two states, any move allowed, no rules | A plain field |
| Three or more states, or any move that must be refused, has a permission, or has effects | A transition table and one function (below) |
| Nested or parallel states, timers, many events | The project's library, or ask before adding one |
| Steps across services or days, with retries and undo | A workflow: the project's engine, or a table of steps with compensation |

Several booleans that depend on each other (`is_paid`, `is_cancelled`) are a hidden state
machine. Replace them with one status when you touch them.

Not everything is a state. Keep "late" or "has a balance" as values worked out from facts.
Two things that change on their own (payment and delivery) are two statuses, not one list
of combinations.

## Write the table first

Agree on it before code. A missing rule here is a product decision: ask.

| From | Action | To | Who | Must be true | After commit |
|---|---|---|---|---|---|
| draft | submit | pending | owner | has items | notify approver |
| pending | approve | approved | approver, not the owner | within limit | notify owner |
| pending | reject | rejected | approver | has a reason | notify owner |
| draft, pending | cancel | cancelled | owner | - | - |

Name states as conditions ("approved") and actions as verbs ("approve"). Say which state is
first and which are final.

## One way in

```text
TRANSITIONS = {
    (PENDING, APPROVE): Rule(to=APPROVED, permission="approve", guard=within_limit),
    ...
}

command transition(owner_id, record_id, action, actor, reason=None):
    in transaction:
        record = find(owner=owner_id, id=record_id) with lock
        rule = TRANSITIONS.get((record.status, action)) or raise IllegalMove(record.status, action)
        require_permission(actor, rule.permission, record)
        rule.guard(record, actor)
        before = record.status
        record.status = rule.to
        save status
        add history(record, before, rule.to, action, actor, reason, now)
        after commit: effects for this action
```

- Only this command sets the status: API, jobs, imports, admin and webhooks all call it.
  Search for other writers, bulk updates included.
- The API offers actions ("approve"), not a status field to write.
- Guards are plain functions on values. They decide and change nothing.
- Show callers which actions are allowed now, from the same table, so screens do not copy
  the rules. The command still checks.

## Storage

- A check, enum or foreign key allows known statuses only. Values are stable words; labels
  for people live elsewhere.
- Facts that belong to a state are required in it: approved needs who and when.
- Without a lock, make the move conditional: `set status = new where id = ? and owner = ?
  and status = old`, then check that one row changed.
- History only grows: from, to, action, who, when, why, and the request or event id.

## Repeats, races and failures

- **Illegal move:** a stable error code (conflict), the current state, and no change.
- **Same request again:** decide per action. With the same key, return the first result;
  otherwise refuse. Never send the effects twice.
- **Two people at once:** one wins; the other gets the conflict.
- **Late or out-of-order events:** check against the current state and the event's own order.
  Keep or ignore on purpose, and record it.
- **Work in progress:** commit "processing", do the outside call, then commit the result.
  Never hold the transaction during the call. Unknown result: ask the provider before
  trying again.
- **Stuck records:** every non-final state that waits on something has a time limit, an owner
  and a way out. Measure how many sit in each state, and for how long.
- **Undo** is a new action with its own rules (reopen, refund), not an edit of history.

## Changing the machine

- **Add a state:** first make every reader accept it (old clients, jobs, reports, filters),
  then start writing it.
- **Remove or rename:** stop writing it, move the old records, then drop it.
- Give unknown values a safe path in readers. Write out every branch, so the compiler or a
  test catches a missing one.
- Long-running records may need the rules they started with: store the version.

## Tests

- [ ] Every allowed row of the table, with history and effects.
- [ ] Every other pair of state and action is refused: generate these from the table.
- [ ] Each guard and permission, both ways; another owner's record.
- [ ] A repeat, and two at the same time.
- [ ] Effects do not run when the transaction fails.
- [ ] Every non-final state can reach a final one.
