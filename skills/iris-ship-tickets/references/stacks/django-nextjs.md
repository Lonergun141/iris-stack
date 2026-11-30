# Django API with a Next.js app

## Fast backend tests

`--reuse-db` on every run; `--create-db` once when the branch adds a migration or was
switched across migrations. Iterate with `-k` or `--lf`, then the whole changed file once.
In Docker, name the container from `docker ps`. Git Bash on Windows:
`export MSYS_NO_PATHCONV=1` first.

## Data for a reproduction

Through the app first. Otherwise `manage.py shell` in the backend that owns the data,
using its services and factories. Never raw SQL.

## Running product

The backend usually reloads by itself; Celery workers do not: restart them after a
branch switch. Restart the frontend only for frontend changes; clear `.next` if a change
does not show. A database migrated on one branch may not run another's chain.

## End-to-end test (Playwright)

```ts
import { expect, test } from "@playwright/test";

test.describe("ABC-123: closed booking cannot be approved", () => {
  test("ABC-123: shows why and keeps the status", async ({ page }) => {
    await page.route("**/api/auth/me", (r) => r.fulfill({ json: fakeUser }));
    await page.route("**/api/bookings/7", (r) => r.fulfill({ json: closedBooking }));
    await page.route("**/api/bookings/7/approve", (r) =>
      r.fulfill({ status: 409, json: { code: "booking_closed" } }));

    await page.goto("/bookings/7");
    await page.getByRole("button", { name: "Approve" }).click();

    await expect(page.getByText("This booking is closed")).toBeVisible();
  });
});
```

Seed the session with the existing helper or `addInitScript`. Base URL from
`PLAYWRIGHT_BASE_URL`. Run: `PLAYWRIGHT_BASE_URL=http://localhost:3000 npx playwright test
<file> --workers=1`. `page.route` does not see requests made by server components: fake
those at the server's API address, or test through a client screen.

## Guards on the commit being pushed

Archive that commit, not the working tree: `git archive <sha> <paths>`, unpack into an
empty folder, run the guard there. To prove a branch adds nothing on top of an open fix:
`git merge-tree --write-tree <branch> <fix branch>` and run it on that tree.
