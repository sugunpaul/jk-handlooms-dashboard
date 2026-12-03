# jk-handlooms-dashboard

Admin portal for JK Handlooms: catalog, inventory, orders, customers, analytics, marketing,
storefront content and store settings. Built with Next.js (App Router) and TypeScript, styled with
Tailwind CSS v4 and shadcn/ui.

The dashboard has **no backend of its own**. It uses the API in the `jk-handlooms` project
(`jk-handlooms/apps/api`): browser requests to `/api/*` are proxied to `API_BASE_URL`
(see `next.config.ts` and `src/lib/api.ts`).

## Getting started

```bash
npm install
cp .env.example .env.local   # optional; defaults to http://localhost:4000/api
npm run dev                  # http://localhost:3001
```

The storefront (`jk-handlooms/apps/web`) runs on port 3000 and the API on 4000, so the dashboard
uses port 3001.

Demo sign-in: `owner@jkhandlooms.in` / `handloom123`.

## Scripts

| Script              | What it does                     |
| ------------------- | -------------------------------- |
| `npm run dev`       | Development server on port 3001  |
| `npm run build`     | Production build                 |
| `npm start`         | Serve the production build       |
| `npm run lint`      | ESLint (Next.js config)          |
| `npm run typecheck` | TypeScript, no emit              |

## Data and sign-in (current state)

The jk-handlooms API currently offers customer auth and customer orders only: it has no admin
endpoints or admin roles. Until it does:

- Pages read and write a demo store, `src/lib/data/store.ts`, seeded from `src/lib/data/mock.ts`
  and saved in the browser's localStorage. Every component goes through that module's `useDB`
  hook and `actions`, so moving to the API means changing that one file.
- Sign-in (`src/lib/auth.ts`) is a client-side demo session. It is **not secure**: replace it
  with the API's session auth plus a server-side admin role check before going live.
- Image uploads (`src/lib/storage/r2.ts`) stay in the browser session until presigned R2
  uploads are added to the API.

## Project layout

```
src/
  app/
    (admin)/          every admin route, behind the AdminShell auth gate
    login/            sign-in page
    layout.tsx        root layout: fonts, metadata, toaster
  components/
    admin/            admin pages, sidebar, shell and shared admin UI
    ui/               shadcn/ui primitives
  lib/
    api.ts            client for the jk-handlooms API
    auth.ts           demo admin session
    data/             types, demo store, mock seed, analytics helpers
```
