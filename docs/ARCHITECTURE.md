# Architecture Notes

This document covers non-obvious behavior and design constraints across `rill-pos`.

## Route Protection & Content Security Policy (`proxy.ts`)

- Protects `/dashboard/:path*` by verifying the `rill_session` cookie; unauthenticated requests redirect to `/login?next=<path>`.
- Redirects authenticated users away from `/login` to `/dashboard`.
- Redirects `/` to `/dashboard`.
- Generates a per-request random nonce and sets a `Content-Security-Policy` header (`style-src 'self' 'unsafe-inline'` is allowed for ApexCharts and Tailwind dynamic styles).

## Session & Data Access (`lib/session.ts`, `lib/dal.ts`, `lib/data.ts`)

- Sessions are HS256 JWTs signed with `AUTH_SECRET` via `jose`, validated at runtime with Zod, and stored in an HTTP-only `rill_session` cookie (`secure` in `production`, `sameSite: "lax"`).
- Cookie lifetime is 7 days when `rememberMe` is enabled, otherwise 24 hours.
- `lib/data.ts` is `server-only` and guards queries with `requireSession()` (wrapped in React `cache()` for per-request deduplication).

## Database & Numeric Parsing (`lib/db.ts`)

- Uses a shared `@neondatabase/serverless` `Pool` (`max: 10`, cached on `globalThis` in non-production environments).
- Registers a type parser for PostgreSQL OID `1700` (`NUMERIC`) so decimal columns come back as JavaScript `number` values instead of strings.

## Server-Side Pricing & Transactional Inventory (`lib/actions/orders.ts`)

- `createOrder` ignores client-calculated totals and recomputes the order total on the server from `station_pricing`.
- Order creation, payment settlement (`markOrderPaid`), payment revert (`revertOrderToUnpaid`), and cancellation (`cancelOrder`) run inside `BEGIN`/`COMMIT`/`ROLLBACK` transactions with `FOR UPDATE` row locks on `inventory`.
- Stock is deducted only when an order is `paid` (at creation or when settled via `markOrderPaid`) and restored on `cancelOrder` or `revertOrderToUnpaid`.
- Every stock mutation appends an audit row to `inventory_logs`.

## Timezone Cutoffs (`lib/data.ts`)

- Daily dashboard metrics and 7-day revenue series use `Asia/Manila` day boundaries in SQL rather than UTC.

## Rate Limiting & Admin PIN Guard (`lib/rate-limit.ts`, `lib/actions/utils.ts`)

- Login attempts are rate-limited to `10` requests per `60s` per `IP:username`.
- PIN attempts are rate-limited to `5` requests per `60s` per `pin:${session.userId}`.
- When `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are missing (or if Redis errors), `lib/rate-limit.ts` fails open to preserve availability. **Always configure Upstash Redis in production.**
- `authorizePinAction` checks for an active session, validates a 4–8 digit numeric PIN with Zod, applies `pinRateLimiter`, and compares SHA-256 digests with `crypto.timingSafeEqual`.
- Actions guarded by `authorizePinAction`: `cancelOrder`, `revertOrderToUnpaid`, `deleteCustomer`, `updateInventoryStock`, and `updateStationPrices`.

## Soft-Deleted Customers (`lib/actions/customers.ts`)

- `deleteCustomer` sets `is_active = FALSE` instead of deleting the row so historical orders and ledger totals remain intact.

## API Routes & Revalidation

- `app/api/orders/daily-revenue/route.ts` and `app/api/orders/historical/route.ts` serve chart and ledger queries alongside Server Actions.
- Mutations call `revalidateDashboard()`, which invokes `revalidatePath("/dashboard", "layout")`.
