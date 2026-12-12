# Wild Inn Safaris

The Safari app from the supplied archive runs at `/safari` in the combined Wild Inn site. It includes destination guides, booking forms, Razorpay checkout, reels and Safari admin.

## Local development

From the project root, run `npm run install:all` once. Start the shop and Safari pages with `npm run dev:frontend` on port 3000 and both APIs with `npm run dev:backend` on port 4000. Use the [local homepage](http://localhost:3000) to switch between them.

For real booking data, set these values in `safari/.env.local` or in the shared backend environment:

| Variable              | Purpose                                                                   |
| --------------------- | ------------------------------------------------------------------------- |
| `DATABASE_URL`        | Existing Neon Postgres database for packages, coupons, bookings and reels |
| `RAZORPAY_KEY_ID`     | Razorpay key ID                                                           |
| `RAZORPAY_KEY_SECRET` | Server-side Razorpay secret                                               |
| `ADMIN_PASSCODE`      | Safari admin passcode for `/safari/admin`                                 |

Without credentials, visitors can view bundled package prices and reels. Use test Razorpay keys and a staging database to verify payments.

## Production

The frontend build includes Safari. The web server serves its pages and media, and the shared backend handles its API under `/safari/api`.

See the [project deployment instructions](../README.md#deploy-to-wildinnin) for the full setup.
