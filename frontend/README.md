# HabitFlow web

The Next.js 16 front end for HabitFlow. See the [root README](../README.md)
for the product and how to run the API, and [DESIGN.md](../DESIGN.md) for
the design system.

```bash
cp .env.example .env.local
npm install
npm run dev
```

## Layout

```
src/
  app/              routes: (app) behind auth, (auth) sign-in pages, the homepage, 404 and error pages, icons and OG image
  components/
    ui/             the design system: Button, Field, Dialog, Sheet, Select, Menu, Segmented, TickGrid, StatStrip, states…
    layout/         app shell, sidebar, command palette, quick add, shortcuts
    brand/          logo
  features/<area>/  each area's API hooks, views and forms: auth, todos, calendar, board, projects, habits, focus, health, settings, marketing
  hooks/            use-hotkeys, use-mounted
  lib/              api client, env (Zod-validated), dates, types, cn
```

## Conventions

- Server state lives in TanStack Query (one `api.ts` per feature); UI state
  that outlives a component lives in small zustand stores.
- Forms use React Hook Form with Zod schemas; server validation issues map
  back onto fields.
- Components take tokens, never raw colours: `bg-surface`, `text-fg-muted`,
  `border-border`, `bg-accent`.
- Every view handles loading (a shaped skeleton), empty (with the next step)
  and error (with retry).

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | API origin |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for metadata, sitemap and OG |
| `NEXT_PUBLIC_REPO_URL` | Source link on the homepage |
