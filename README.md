# Rill POS

Rill POS is a point-of-sale and operations dashboard for a water refilling station. Station staff and administrators use it to record refill and retail orders, manage active delivery and walk-in queues, track inventory stock and audit logs, maintain customer records, and review revenue analytics.

**Live demo:** [rill-pos-demo.vercel.app](https://rill-pos-demo.vercel.app) (uses disposable sample data with a one-click **Try Demo** button).

## Screenshots

### POS Dashboard
![Rill POS Dashboard](docs/screenshots/dashboard-ss.jpg)

### Orders Ledger & Analytics
![Rill POS Orders Ledger](docs/screenshots/ordersledger-ss.jpg)

### Customers
![Rill POS Customers](docs/screenshots/customers-ss.jpg)

## Features

- **POS & Order Queue (`/dashboard`)**: Create `delivery` and `walk_in` orders for round/slim 5-gallon refills, new containers, and bottled water (`500ml`, `1L`); settle unpaid orders via `cash` or `online`; revert paid orders or cancel orders with admin PIN authorization.
- **Orders Ledger & Analytics (`/dashboard/orders`)**: Filter historical orders by date, view revenue and container charts, and export reports to PDF.
- **Customers (`/dashboard/customers`)**: Add, edit, paginate, and soft-delete customers while tracking order count, total spent, and last order date.
- **Inventory (`/dashboard/inventory`)**: Track stock for `round_5gal`, `slim_5gal`, `bottled_500ml`, and `bottled_1l`; make manual adjustments and inspect `inventory_logs`.
- **Pricing Settings (`/dashboard/settings`)**: Update `station_pricing` (PIN-protected) and sync `inventory.unit_price` for retail catalog items.
- **Authentication (`/login`)**: Username/password sign-in using `bcryptjs` password verification and HTTP-only HS256 JWT sessions.

## Tech Stack

| Layer | Stack |
| --- | --- |
| Framework | Next.js (App Router), React, TypeScript |
| Styling & UI | Tailwind CSS v4, `@base-ui/react`, shadcn/ui, Lucide, Heroicons |
| Database | PostgreSQL via `@neondatabase/serverless` |
| Auth & Security | `jose` (HS256 JWT), `bcryptjs`, Upstash Redis (`@upstash/ratelimit`) |
| Validation | Zod |
| Charts & Export | ApexCharts, jsPDF (`jspdf-autotable`), `date-fns` |
| Testing & Lint | Vitest, Playwright, ESLint |
| Package Manager | `pnpm` |

## Prerequisites

- **Node.js**: Node.js 22 (matches CI).
- **pnpm**: `11.24.0` (`packageManager` in `package.json`).
- **PostgreSQL**: A reachable PostgreSQL database (Neon serverless driver is used).
- **Upstash Redis**: Required for production; optional for local development (rate limiting fails open if omitted).

## Setup

1. **Install dependencies**

   ```bash
   pnpm install
   ```

2. **Configure environment variables**

   ```bash
   cp .env.example .env.local
   ```

   Fill in the variables in [Environment Variables](#environment-variables).

3. **Run database migrations**

   ```bash
   pnpm db:migrate
   ```

   `scripts/migrate.mjs` loads `.env.local` (or `.env`) automatically and accepts a PostgreSQL connection string as a CLI argument.

4. **Create the first login user**

   Set `USER_NAME`, `USER_USERNAME`, `USER_EMAIL`, and `USER_PASSWORD` in your shell (or temporarily in `.env.local`), then run:

   ```bash
   pnpm user:create
   ```

   `scripts/create-user.mjs` lowercases the username, hashes the password with `bcryptjs` (cost `12`), and inserts into `users` with `ON CONFLICT (username) DO NOTHING`.

5. **(Optional) Seed sample data**

   Use a **disposable database**—never production. See [Scripts](#scripts) for details.

6. **Start the dev server**

   ```bash
   pnpm dev
   ```

   Visiting `/` redirects to `/dashboard`, which redirects unauthenticated requests to `/login`.

## Environment Variables

| Name | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Direct PostgreSQL connection string used by migration, seed, and clear scripts (and fallback for `lib/db.ts`). |
| `DATABASE_URL_POOLED` | No | Pooled PostgreSQL connection string preferred at runtime by `lib/db.ts`. |
| `AUTH_SECRET` | Yes | Secret used to sign and verify HS256 session JWTs in `lib/session.ts`. |
| `ADMIN_PIN` | Yes (for PIN-guarded actions) | 4–8 digit numeric PIN required to cancel or revert orders, delete customers, overwrite inventory stock, and update prices. |
| `UPSTASH_REDIS_REST_URL` | **Yes in production** (optional in dev) | Upstash Redis REST URL for login and PIN rate limiting. Without it, rate limiting fails open and allows unlimited password and PIN guesses. |
| `UPSTASH_REDIS_REST_TOKEN` | **Yes in production** (optional in dev) | Upstash Redis REST token paired with `UPSTASH_REDIS_REST_URL`. |
| `DEMO_MODE` | No (demo deployment only) | Set to `"true"` on a separate demo deployment to enable the one-click **Try Demo** button, demo banner, and PIN hints. Leave unset in production. |
| `DEMO_PIN_HINT` | No (demo deployment only) | Public throwaway PIN displayed inside PIN authorization modals when `DEMO_MODE="true"`. |
| `E2E_USERNAME` | For Playwright E2E | Login username read by `e2e/helpers/auth.ts`. |
| `E2E_PASSWORD` | For Playwright E2E | Login password read by `e2e/helpers/auth.ts`. |

## Scripts

> **Warning:** `pnpm seed`, `pnpm seed:3years`, and `pnpm clear` truncate `orders`, `customers`, and `inventory_logs`. Always run seed, clear, and E2E tests against a **disposable database**, never production.

| Command | Underlying Command | Notes |
| --- | --- | --- |
| `pnpm dev` | `next dev` | Starts the dev server at `http://localhost:3000`. |
| `pnpm build` | `next build` | Runs the production build. |
| `pnpm start` | `next start` | Serves the production build. |
| `pnpm lint` | `eslint` | Runs ESLint. |
| `pnpm test` | `vitest run` | Runs unit tests in `lib/__tests__/**/*.test.ts`. |
| `pnpm db:migrate` | `node scripts/migrate.mjs` | Creates tables, indexes, constraints, and default rows. Drops and recreates `orders_order_type_check`. |
| `pnpm user:create` | `node scripts/create-user.mjs` | Creates a user from `USER_NAME`, `USER_USERNAME`, `USER_EMAIL`, and `USER_PASSWORD` (`ON CONFLICT DO NOTHING`). |
| `pnpm seed` | `node scripts/seed-three-years.mjs` | **Destructive**: truncates `orders`, `customers`, and `inventory_logs`, then inserts 55 customers and 3 years of orders. Preserves `users`. |
| `pnpm seed:3years` | `node scripts/seed-three-years.mjs` | Alias for `pnpm seed`. **Destructive**. |
| `pnpm clear` | `node scripts/clear-data.mjs` | **Destructive**: truncates `orders`, `customers`, and `inventory_logs`, and resets `inventory` stock to defaults (`50`, `30`, `120`, `60`). Preserves `users`. |

Other scripts in `scripts/` (not in `package.json`):

- `scripts/seed-30-days.mjs` — Appends 30 days of orders without truncating.

## Running Tests

### Unit Tests (Vitest)

Uses `environment: "node"` with a `server-only` stub (`lib/__tests__/stubs/server-only.ts`). No database or Redis connection is required:

```bash
pnpm test
```

### End-to-End Tests (Playwright)

Runs Chromium specs under `e2e/` against `http://localhost:3000` (starts `pnpm run dev` automatically if no server is running). Run against a **disposable database** only.

One-time browser setup:

```bash
pnpm exec playwright install chromium
```

Run tests:

```bash
pnpm exec playwright test
```

E2E tests require `.env.local`, a disposable database, and a login user matching `e2e/helpers/auth.ts`.

### CI

`.github/workflows/ci.yml` runs on pushes and pull requests to `main`:

1. `pnpm install --frozen-lockfile`
2. `pnpm test`
3. `pnpm build` (with mock `DATABASE_URL` and `AUTH_SECRET`)

## Architecture

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for details on CSP/route protection, session handling, transactional inventory locking, `Asia/Manila` timezone cutoffs, rate limiting, and the PIN guard.

## Project Structure

```text
app/            # App Router pages (login, dashboard/*) and API routes (api/orders/*)
components/     # Shared navigation, toast/calendar, and UI primitives
docs/           # Architecture documentation
e2e/            # Playwright specs and auth helper
lib/            # DB pool, data queries, Server Actions, schemas, session, rate limit, tests
scripts/        # Database migration, seed, and clear scripts
proxy.ts        # Auth redirects and per-request CSP nonce header
```
