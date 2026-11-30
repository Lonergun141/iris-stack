# Find the feature in source

Four things: its address, the menu path to it, the words on screen, and what changed.

| Project | Addresses | Words and views |
|---|---|---|
| Next.js App Router | `app/**/page.*`; `(group)` folders are not in the address | components it imports |
| Next.js Pages, Nuxt, SvelteKit, Astro, Remix | `pages/`, `routes/` | the same files and their components |
| React Router, Vue Router, Angular | the router's config | components it names |
| Django, Flask, FastAPI with templates | `urls.py`, route decorators | templates, forms, translation files |
| Rails | `config/routes.rb` | `app/views`, locale files |
| Laravel | `routes/web.php` | `resources/views`, `lang/` |
| ASP.NET | attributes, `Pages/` | Razor files, resource files |
| Other | search the source for a visible label | where the label is used |

- **Menu path:** search for the route in the navigation or sidebar data.
- **Words:** labels may come from translation files. Use the language the walkthrough runs
  in.
- **What changed:** `git log --oneline -20 -- <paths>`, `git log --grep=<term>`, the PR.
- **Guards:** settings, permissions and flags that hide the screen. They go in "Before you
  start".
- **Messages:** success and error texts, for `waitFor` and `expect`.
