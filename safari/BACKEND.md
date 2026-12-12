# Backend / deployment

The shared backend in `backend/src/server.ts` serves the Safari and ecommerce APIs on port 4000. The frontend serves Safari pages using Vite middleware in development and the built assets from `safari/dist/` in production. It forwards Safari API requests to the backend.

## Why it needs a host

`/safari/api/checkout/*` creates Razorpay orders with the secret key and verifies
payment signatures on the server. Safari admin and price editing use the Neon database.

## Deploy with the shop

Follow the [deployment instructions](../README.md#deploy-to-wildinnin). Configure the Safari Neon connection, Razorpay credentials and admin passcode on the shared backend.

## After deploying — one-time DB setup on the host's database

Reuse the existing Safari Neon database to preserve bookings. If you provision a fresh database:

```
psql "$DATABASE_URL" -f db/schema.sql   # or paste into Neon SQL editor
npm run db:coupons                       # seed the 10 coupon codes
npm run db:packages                      # seed package prices from destinationsData.ts
```

## Editing prices

Prices live in the Neon **`packages`** table and are edited from **/safari/admin →
Experiences & prices**. Changes take effect on the next checkout immediately — no
redeploy. `server/pricing.json` (generated from `src/data/destinationsData.ts` at build)
is only the fallback used before the first edit / when the DB is unreachable.

To change the *starting* prices in code: edit `src/data/destinationsData.ts`, then
`npm run db:packages` (re-seeds only missing rows) or `node scripts/seed-packages.mjs --force`
(overwrites every row — discards admin edits).
