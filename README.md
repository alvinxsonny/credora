# Credora

Credora is a local-first loan-application web application built to preserve user state across reloads, offline transitions, and device switches.

*(Demo prototype for SNH-WD-01. All loan products, rates, credit decisions, and document uploads are simulated.)*

---

## Key Capabilities

- **Local-First Persistence:** Field edits, active step, scroll position, focused field, open panels, and saved EMI comparison scenarios are written to IndexedDB (Dexie, isolated per user as `credora-<userId>`).
- **Per-Field Optimistic Concurrency Sync:** Edits are queued as idempotent operations (`opId = deviceId:fieldId:version`) and synced to Postgres in a single locked transaction (`SELECT ... FOR UPDATE`).
- **Conflict Resolution:** Edits to different fields merge automatically. Concurrent edits to the same field surface a side-by-side resolution card (*Keep yours*, *Use theirs*, or *Edit manually*).
- **Offline Support:** Precached via Serwist (`@serwist/next`), allowing the application shell and all 5 steps to load and operate offline, with `navigator.sendBeacon` flush on tab close and `BroadcastChannel` sync across tabs.
- **Cross-Device Resume & Chunked Uploads:** Device snapshots power a *Continue where you left off* card on other devices. Documents up to 5 MB upload in 256 KB chunks with SHA-256 verification and automatic same-device resume.

---

## Architecture Overview

1. **Client (`src/client/`)**: React UI reads and writes only to Dexie (`local-db.ts`). A background `SyncEngine` (`engine.ts`) polls every 3 seconds when online and visible, pushes pending ops, applies remote changes (`sync-core.ts`), and handles exponential backoff.
2. **Service Worker (`src/app/sw.ts`)**: Precaches static routes and build assets while keeping `/api/*` strictly network-only.
3. **Server (`src/app/api/`)**: Next.js Route Handlers authenticate via Better Auth, validate payloads with Zod against `src/lib/fields.ts`, execute transactional sync (`src/lib/sync-server.ts`), and recompute step permissions (`src/lib/permissions.ts`).
4. **Database (`src/db/`)**: Neon Postgres with Drizzle ORM (`@neondatabase/serverless` WebSocket pool for transactions).

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript strict)
- **Styling & UI:** Tailwind CSS v4, shadcn/ui, Geist Sans & Geist Mono, Framer Motion, Lucide React
- **Database & ORM:** Neon Postgres, Drizzle ORM, `drizzle-kit`
- **Auth:** Better Auth (email/password + Google OAuth)
- **Offline & Local State:** Dexie, `dexie-react-hooks`, Serwist (`@serwist/next`)
- **Validation & Testing:** Zod, Vitest, Playwright

---

## Local Setup

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in the required values:

```bash
cp .env.example .env.local
```

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_APP_URL` | Public app URL (e.g. `http://localhost:3000`) |
| `BETTER_AUTH_URL` | Auth base URL (e.g. `http://localhost:3000`) |
| `BETTER_AUTH_SECRET` | Random 32+ character secret (`openssl rand -base64 32`) |
| `DATABASE_URL` | Neon pooled connection string |
| `DATABASE_URL_UNPOOLED` | Neon direct connection string (used for migrations) |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret |

### 3. Run Database Migrations

```bash
pnpm db:migrate
```

### 4. Start Development or Production Server

```bash
# Development (Turbopack, service worker disabled)
pnpm dev

# Production (webpack build with Serwist service worker)
pnpm build
pnpm start
```

---

## Available Scripts

| Command | Purpose |
|---|---|
| `pnpm dev` | Start Next.js development server |
| `pnpm build` | Build production bundle with webpack and Serwist |
| `pnpm start` | Start production server |
| `pnpm lint` | Run ESLint |
| `pnpm typecheck` | Run TypeScript compiler check (`tsc --noEmit`) |
| `pnpm test` | Run Vitest unit tests |
| `pnpm test:e2e` | Run Playwright end-to-end tests |
| `pnpm db:generate` | Generate Drizzle SQL migrations |
| `pnpm db:migrate` | Apply Drizzle migrations to Postgres |
| `pnpm db:studio` | Open Drizzle Studio |
| `npx tsx scripts/cleanup-demo.ts` | Delete throwaway demo users older than 24 hours |
