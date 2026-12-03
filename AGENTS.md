# JK Handlooms Admin — technical rules

- Next.js App Router + TypeScript. Check `node_modules/next/dist/docs/` before using a Next API: this version differs from older releases (e.g. `params`/`searchParams` are Promises, `error.tsx` receives `retry`).
- No backend in this repo. Server data comes from the jk-handlooms API (`jk-handlooms/apps/api`) through `src/lib/api.ts`; `/api/*` is proxied to `API_BASE_URL` by `next.config.ts`.
- All admin pages live under the `src/app/(admin)` route group, whose layout renders `AdminShell` — the single, client-only auth gate that redirects to `/login`.
- Route files are thin: they export `metadata` (via `adminMetadata`) and render a client page component from `src/components/admin/`.
- Components read/write data only through `src/lib/data/store.ts` hooks/actions — so the demo store can be swapped for API calls in one place.
- Mock seed data lives only in `src/lib/data/mock.ts` — keeps sample data separate from the real data layer.
- Image uploads go through `src/lib/storage/r2.ts` with keys `products/{weave}/{slug}/main|image-N.webp` — storage secrets stay server-side (in the API).
- Remaining admin views use focused shared workbench editors and domain page modules — keeps interactions consistent without duplicating forms.
- Demo admin directory is read-only until server-validated roles and invitations are connected — never present client-side role edits as secure access management.
