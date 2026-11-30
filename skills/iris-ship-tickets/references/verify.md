# Check the running product

Use the project's own run or verify skill when it has one. Otherwise:

1. **Know what is running.** Which branch, build and database? A server may serve the
   checkout, a container, or an old build. Restart only what the change needs (read
   `git diff --name-only <old>..<new>`); background workers often need it.
2. **Start by the project's docs.** Record every process you start, and stop only those,
   by id, never by name.
3. **Sign in** as the profile says. Never type a password. If sign-in needs one, ask the
   user to sign in, or use a test session the project provides.
4. **Use allowed accounts only.** Never production; never a forbidden account. Restore
   settings you change.
5. **Walk the steps as a user.** Capture every step, not only the result.

| Product | Drive it with | Evidence |
|---|---|---|
| Web | Browser tool, or the project's browser runner | Screenshot per step, console, failing request |
| Service with a screen | The screen that calls it | Screenshot and the response |
| API only | HTTP client with a test token | Request and response, secrets hidden |
| Mobile or desktop | Simulator, emulator or the app | Screenshot per step, logs |
| Command line or library | The command, or a small caller | Command and real output |
| Job or pipeline | Trigger it for real, read the result | Input, output, logs |

6. **Bug:** same data and steps as the reproduction. Keep before and after.
7. **Permission, visibility, audit:** when the change touches them, check as a user
   without access, as another owner, and read the record it leaves.
8. A check you could not run is reported as not run, with the reason. Hide personal
   details in anything you post.
