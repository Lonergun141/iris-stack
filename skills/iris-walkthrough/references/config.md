# Walkthrough config

One JSON file per project, in `~/.iris/projects/<owner>-<repo>.walkthrough.json`. It says
where a walkthrough may run and where a password may be typed. No secrets in it: the
runner refuses a config that holds the credentials.

```json
{
  "environments": [
    { "name": "Local", "kind": "local", "baseUrl": "http://localhost:3000", "modes": ["smoke"] },
    { "name": "Staging", "kind": "staging", "baseUrl": "https://staging.example.com", "modes": ["smoke", "guide"] }
  ],
  "workspaceLabel": "Company",
  "signIn": { "type": "form", "path": "/login" }
}
```

- `kind`: local, test, staging, preview, qa or demo. Production is not a kind. `local`
  must be on localhost; everything else needs https.
- `modes` defaults to `["smoke"]`. Give `guide` to the environment whose screens readers
  will see.
- If you cannot tell whether an address is production, ask. Do not label it yourself.

Limits: a plain-http address outside localhost is refused (tunnel it, or use https). Two-step
codes, magic links, basic auth and passkeys are not supported.

## Sign-in types

| Type | When |
|---|---|
| `none` | The pages are public |
| `form` | The app's own page asks for email and password, on the app's address |
| `redirect` | A button sends the browser to a hosted sign-in page (Auth0, Cognito, Keycloak, WorkOS and others) |

| Key | Default | Meaning |
|---|---|---|
| `path` | `/login` | Where sign-in starts |
| `openButton` | `Sign in` | Redirect: the button that leaves the app |
| `hosts` | none | Redirect, required: the only hosts a password may be typed into. Exact, or `*.name.example`. Never an SSO provider |
| `blockedHosts` | none | Never type there, even if `hosts` matches. List production here when a wildcard could cover it |
| `emailSelector`, `passwordSelector` | email and password inputs | CSS. Sign-in by username: point `emailSelector` at it and put the username in `WALKTHROUGH_EMAIL` |
| `continueButton`, `submitButton` | `^continue( with email)?$`, `^(sign in\|log in\|continue)$` | Patterns for the button names; change them for another language |
| `signInPaths` | `path` and `/auth/` | Addresses that still mean "signing in"; a trailing `/` matches everything below |
| `successSelector` | none | Something visible only after sign-in. Needed when the address does not change |
