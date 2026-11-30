# Security and privacy

Read this when a change touches sign-in, permissions, owned data, user input that
reaches another system, files, secrets, or a new way in.

## Who may do what

- Deny by default. Check on the server, on every way in: API, jobs, imports, exports,
  admin, tools, webhooks, sockets. A hidden button is not a check.
- Check the action and the record: may this caller do this, to this record, for this
  owner? Guessing ids must not work.
- Check fields too: who may read or set this one? Never let input set role, owner,
  price or status by accident (mass assignment).
- Totals, exports, search, counts and error messages leak hidden values. Scope them
  like the rows.
- Changing role, email, password, payout or security settings asks for fresh proof of
  identity where the project supports it.

## Sign-in and sessions

- Use the framework's or provider's sign-in. Do not write your own cryptography.
- Passwords: a modern slow hash (Argon2id, scrypt or bcrypt) with its library's
  current advice. Compare secrets in constant time.
- Tokens: verify signature, algorithm, issuer, audience and expiry. Short life, with a
  way to revoke. Store only hashes of long-lived ones.
- Cookies: Secure, HttpOnly, SameSite. Cookie-authenticated writes need CSRF
  protection. CORS lists exact origins; never reflect any origin with credentials.
- Limit attempts on sign-in, reset and codes. Do not reveal whether an account exists.

## Input that reaches something else

| Reaches | Do |
|---|---|
| Query | Parameters; allowlisted identifiers |
| Shell | No shell; argument list; allowlisted program |
| HTML, email, templates | Escape by default; sanitize rich text with a maintained library; user text is never a template |
| URL the server fetches | Allowlist hosts; block private and metadata addresses after resolving and on each redirect; set time and size limits |
| File path | Generated names; resolve, then confirm it is inside the folder |
| Deserializer, XML, archive | Safe formats; entities off; limit size, count and paths |
| Regular expression | Bounded, or a linear-time engine |
| Redirect | Relative or allowlisted |
| Language model or agent | Treat its output as untrusted input; check permission at the tool, not in the prompt |

Uploads: check size and real type, store outside the web root, serve from a separate
origin or as a download, scan where policy says.

## Secrets and personal data

- Secrets come from the environment or a secret store: never in code, logs, URLs,
  test fixtures or error reports. If one leaked, say so and rotate it; deleting the
  line is not enough.
- Collect and keep the least. Know where personal data goes: logs, caches, events,
  exports, vendors, backups, analytics.
- Logs hold ids, not bodies, tokens, passwords or card numbers.
- Encrypt in transit; at rest where the data needs it.

## Supply chain

- Add a dependency only for real need. Check it is maintained, licensed for the
  project, and the right name. Commit the lockfile. Read install scripts of unknown
  packages. Pin build actions and images.

## Prove it

Tests for: not signed in, signed in without permission, another owner's id in the path
and in the body, a forbidden field, an oversized input, and a repeat.
Report a weakness you find outside the change; do not fix it silently, and do not
publish a working exploit.
