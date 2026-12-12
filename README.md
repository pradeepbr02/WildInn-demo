# Wild Inn

Wild Inn combines Safari Booking, served at `/safari`, with the Wildlife Shop at `/store`. The homepage links to both.

## Render

The root `render.yaml` builds the Express API and Safari's Vite app, then serves both from one Render service. For an existing manually configured service, clear its Root Directory and use the Build Command and Start Command in `render.yaml`. Set `STORE_ONLY=false` and keep the store's existing MongoDB and S3 configuration. The readiness endpoint is `/health/ready`.

Set `CORS_ORIGIN` to the Vercel project's public HTTPS origin. Configure `DATABASE_URL`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `ADMIN_PASSCODE` in Render's environment settings for Safari bookings and admin. Test with Razorpay test keys before enabling live payments.

## Vercel

Select the `frontend` root directory, Node.js 24, and the checked-in Next.js build settings. Set `STORE_ONLY=false`, `BACKEND_URL` to the Render service URL, and `APP_ORIGIN` to the Vercel site's public HTTPS origin. Deploy Render before switching the Vercel homepage to the shared site.

Verify `/store`, `/shop`, `/safari`, `/safari/img/hero-bandipur.webp`, and `/safari/api/packages` on the Vercel URL before changing any domain. Store checkout remains disabled.
