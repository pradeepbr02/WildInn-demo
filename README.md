# Wild Inn Store

Wildlife apparel and souvenirs. This repository contains the Next.js store and Express API.

## Deployment

Create a Render web service using the root `render.yaml` Blueprint. Supply the store MongoDB connection and S3 configuration in Render's environment settings. Use the Vercel site's full HTTPS origin as `CORS_ORIGIN`. The readiness endpoint is `/health/ready`.

On Vercel, select the `frontend` root directory and Node.js 24. Set `STORE_ONLY=true`, `BACKEND_URL` to the Render service URL, and `APP_ORIGIN` to the store's public HTTPS origin. The checked-in Vercel config selects the store build.

Guest checkout and payments are disabled for this deployment. The store deployment does not require Safari services or credentials.
