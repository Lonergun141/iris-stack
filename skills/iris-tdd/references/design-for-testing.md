# Design for testing

Code that is easy to test is usually easy to use.

1. **Take what you depend on; do not build it inside.** Pass the gateway, clock or
   store in, by whatever means the language uses: an argument, a constructor, a
   context value, the framework's own container. Do not add a container for this.

   ```text
   hard:  function charge(order):            client = new Gateway(env.KEY) ...
   easy:  function charge(order, gateway):   ...
   ```

2. **Return results instead of changing things.** `discount_for(cart)` is easier to
   check than `apply_discount(cart)`. Keep the change at the edge.

3. **Small interface, much behind it.** Fewer functions and parameters mean fewer
   tests and less setup.

   ```text
   deep:     [ few, simple calls ]  over  [ a lot of work ]
   shallow:  [ many calls, many options ]  over  [ a pass-through ]
   ```

   Ask: can a function go? Can a parameter become a default? Can the module decide
   this itself?

4. **Separate deciding from doing.** Rules as plain functions on values; input and
   output around them. Test the rules widely and the doing a few times, for real.

The idea of deep modules comes from John Ousterhout, "A Philosophy of Software Design".
