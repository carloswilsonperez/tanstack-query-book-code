# TanStack Query, One Step at a Time — Companion Code (`my-reading-library`)

Official companion monorepo for *TanStack Query, One Step at a Time: From Your First Request to React and Next.js Applications* by **Carlos Wilson**.

**My Reading Library** grows from a three-book catalog into a searchable library with numbered pagination, infinite cursor feeds, book/author details, optimistic reading-list mutations, export job polling, identity-scoped caches, and Vitest + MSW tests—implemented across **two architectures** sharing one `@library/shared` package and one deterministic Express 5 teaching server.

## Monorepo Layout (npm workspaces)

```text
my-reading-library/
├── package.json         # Root manifest declaring npm workspaces & shared scripts
├── packages/
│   ├── server/          # Local Express 5 REST teaching server (chaos controls & logs)
│   └── shared/          # @library/shared: TS types, pure type guards, API, queryOptions
├── react-vite/          # Plain React 19 + Vite 6 + TanStack Query 5.91.0 + Vitest/MSW
└── nextjs-app/          # Next.js 16 App Router + prefetchQuery + HydrationBoundary
```

## Pinned Baseline

* **Node.js `22 LTS`** (or later)
* **React `19.2.4`** & **TanStack Query `5.91.0`**
* **TypeScript `5.9.3`**, **Vite `6.4.6`**, **Axios `1.x`**, **Express `5.x`**
* Pure TypeScript runtime type guards (no extra schema library required) + minimal Tailwind CSS

## Quick Start

Install all workspaces once from the root:

```bash
npm install
```

Run the local Express teaching server (`http://localhost:4000`) in one terminal:

```bash
npm run dev:server
```

Run the React + Vite app (`http://localhost:5173`) in a second terminal:

```bash
npm run dev:web
```

Or run the Next.js App Router app (`http://localhost:3000`):

```bash
npm run dev:next
```

## Local Teaching Server Controls (`packages/server`)

* **Reset state instantly:** `curl -X POST http://localhost:4000/__lab/reset`
* **Chaos query parameters:** `?delay=1200`, `?fail=500`, `?empty=true`, `?flaky=1`
* **Identity boundary header:** `X-Demo-User: alice` or `X-Demo-User: bob`

## Verification Commands

```bash
npm run typecheck   # TypeScript strict check across shared, react-vite, and nextjs-app
npm test            # Vitest + React Testing Library + MSW component & rollback tests
npm run build       # Production builds for both react-vite and nextjs-app
```
