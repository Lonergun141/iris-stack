# JavaScript and TypeScript (vitest, jest, node:test, Playwright)

- Use the manifest's test script and its runner. One file: `vitest run path`,
  `jest path`, `node --test path`, `playwright test path`. Vitest watches by default in
  a terminal: pass `run`.
- Do not mix runners, and do not add a second one.

```typescript
// Strong: what the user of the module sees
test("a cart with a valid item can be checked out", async () => {
  const cart = createCart();
  cart.add(book);

  const order = await checkout(cart, cardThatWorks);

  expect(order.status).toBe("confirmed");
  expect((await getOrder(order.id)).total).toBe("12.50");
});

// Weak: checks the wiring
test("checkout calls the payment service", async () => {
  const process = vi.spyOn(paymentService, "process");
  await checkout(cart, card);
  expect(process).toHaveBeenCalledWith(cart.total);
});
```

Edges with one function per operation, easy to replace one at a time:

```typescript
export const api = {
  getUser: (id: string) => http.get(`/users/${id}`),
  createOrder: (order: NewOrder) => http.post("/orders", order),
};
```

- Components: find by role and label, act as a user, await the result. Do not check
  state, props or class names.
- Network edges: intercept at the network (msw, Playwright `page.route`), not inside
  your own modules.
- `await` every assertion that returns a promise. A missing `await` passes by accident.
- Type checks are separate: most runners do not check types.
- Browser tests follow iris-ship-tickets' end-to-end rules when a ticket needs one.
