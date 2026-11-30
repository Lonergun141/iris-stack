# One end-to-end test per ticket

Its purpose: anyone, and CI, can replay this ticket's check later. Every ticket gets one,
API-only tickets included.

- **Runner:** the project's. If there is none, ask before adding one; until then give the
  closest saved test (HTTP, command, contract) and say so.
- **Place and name:** the project's end-to-end folder; file starts with the ticket id in
  lower case; each test title starts with the ticket id, so tickets can be picked by name.
- **Reuse** existing sign-in and setup helpers. Do not write a second one.
- **Ready for CI:** it needs only the product under test. Fake every outside call at the
  network, sign-in included. No real accounts, email, payment or seeded rows. Addresses
  come from the environment.
- **Covers the ticket:** walk the reproduction and assert the fixed result. It fails on
  the base and passes on the branch. Run both and keep the output.
- **Nothing a user can run changes** (docs, CI settings): give the closest check and say
  why there is no end-to-end test.
- **Cannot be tested:** keep it as a skip whose reason says why. Never leave it out.
- **API-only:** find the screen that uses it and assert what the user sees. No screen:
  use the runner's request client against a faked or environment-given address, and skip
  when that is not set.
- **Creates anything:** unique names per run; cleaned up even on failure.
- **Two people at once:** two sessions, one changes and the other sees it.
- Local data only. Never production or staging.

Failing? Decide first. Test wrong (selector, timing, setup): fix it. Product wrong: the
ticket is not done; send it back. Not sure: treat it as the product.

Run only this ticket's test and any that touch the changed screen, with few workers. If
the machine cannot run it, say it was not run.
