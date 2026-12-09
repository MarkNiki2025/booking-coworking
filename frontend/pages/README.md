# Why this folder is empty

Next.js looks for a `pages` folder in the project root first and then in `src/`.
Without this empty folder it would treat `src/pages` as the old Pages Router and
turn every file there into a route.

- `app/` (project root) — Next.js routes only: params, metadata, `instant`, Suspense.
  Each route renders a page component from `src/pages`.
- `src/pages/<page>/` — the actual page:
  - `page.tsx` — puts the page together from its components
  - `components/` — components used only on this page
  - `hooks/`, `utils/`, `api/` — code used only on this page
- `src/entities/<entity>/` — data of one entity (room, booking, user, dashboard):
  `api/` requests, `types.ts`, `hooks/` for loading it.
- `src/components/`, `src/lib/`, `src/stores/` — shared code used in several places.

Do not put files here.
