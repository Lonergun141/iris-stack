# Next.js App Router (React, TypeScript)

Load with [react](react.md). Detect: `next` in `package.json` and an `app/` folder.
Read the installed major version; behaviour differs between versions. A `pages/`
project does not get the App Router rules.

## Feature folders

Used when the project's written rules and profile are silent. Names are a catalogue,
not a scaffold: `components/`, `lib/` and `page.tsx` are the baseline.

```text
app/(group)/products/
    components/      # .tsx only
    lib/             # the feature's other TypeScript, until a category has two files
    hooks/           # once two hooks
    api/ or services/  # API calls, whichever the project uses
    utils/  types/  constants/  validations/   # each once it has two files
    page.tsx         # thin composition root
```

- No loose `.ts` files beside `page.tsx`.
- One file of a kind stays in `lib/`. The second one moves both to that kind's
  folder, in the same change.
- Find the route group and the shared library from the project (`components/ui/`,
  `components/shared/`, `src/components/`, `app/_components/`, or the alias in
  `tsconfig.json`).

## Conventions

- `page.tsx` composes. Aim well under 100 lines.
- Server Components by default. `"use client"` only for state, effects or browser
  APIs, at the leaves.
- Two paths, one service: a Server Component calls the service (`await
  getProducts()`); a Client Component uses a hook that calls the same service. Never
  add a client hook only to keep the chain.
- `loading.tsx`, `error.tsx`, `layout.tsx` where the module already uses them.
- Type dynamic segments; do not cast. Read tenant, workspace and id from the route.
- `.tsx` and `.ts` in a TypeScript project. No `any`; `unknown` plus narrowing at
  boundaries. `interface XProps` per component; explicit hook return types.
- Heavy or rare components: `next/dynamic`. `ssr: false` only inside a Client
  Component on current versions.
- `next build` can be set to ignore type and lint errors. Run both by themselves.
  `next dev` and `next build` may share `.next`: stop one before the other.

## Worked example: `products/reviews/`

Bad: one 870-line `page.tsx` with `"use client"`, axios in `useEffect`, eight
`useState`s, a redeclared `Review`, inline columns, a copied `ConfirmDialog`, `any`
handlers, a spinner, and "No data".

Good:

```text
products/reviews/
    components/
        reviews-view.tsx       # the client component that composes
        reviews-table.tsx
        review-columns.tsx
        review-dialog.tsx
        reviews-toolbar.tsx
        reviews-skeleton.tsx   # mirrors the table
        reviews-empty.tsx      # icon + message + "Add review"
    hooks/                     # two hooks, so its own folder
        useReviews.ts
        useReviewDialog.ts
    api/
        reviews.ts             # the only place that knows URLs
    lib/
        types.ts               # one types file: stays in lib/
        review-schema.ts       # one schema: stays in lib/
    page.tsx
```

```tsx
// api/reviews.ts
export async function getReviews(params: ReviewQuery): Promise<Paginated<Review>> {
  return apiClient.get("/products/reviews", { params });
}

// hooks/useReviews.ts
export function useReviews(filters: ReviewFilters): UseReviewsResult {
  // paged query and mutations through the project's data layer
  return { reviews, isLoading, error, refetch, pagination, createReview, updateReview, deleteReview };
}

// page.tsx
export default function ReviewsPage() {
  return <PageShell title="Reviews"><ReviewsView /></PageShell>;
}

// components/reviews-view.tsx
"use client";
export function ReviewsView() {
  const [filters, setFilters] = useState<ReviewFilters>(defaultFilters);
  const { reviews, isLoading, error, refetch, pagination, ...mutations } = useReviews(filters);
  const dialog = useReviewDialog();

  if (isLoading) return <ReviewsSkeleton />;
  if (error) return <ErrorState onRetry={refetch} />;
  return (
    <>
      <ReviewsToolbar filters={filters} onChange={setFilters} onAdd={dialog.openCreate} />
      {reviews.length === 0
        ? <ReviewsEmpty onAdd={dialog.openCreate} />
        : <ReviewsTable reviews={reviews} pagination={pagination} onEdit={dialog.openEdit} />}
      <ReviewDialog {...dialog} onSubmit={dialog.editing ? mutations.updateReview : mutations.createReview} />
    </>
  );
}
```

`PageShell`, `ErrorState`, `ConfirmDialog`, `Paginated<T>` and `apiClient` came from
existing code; `Review` derives from the canonical product types.
