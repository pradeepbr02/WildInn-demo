import { createServer, type RequestListener } from 'node:http';
import mongoose from 'mongoose';
import type { RequestHandler } from 'express';
import { createApp } from './app.js';
import { ConfigurationError, readConfig } from './config.js';
import { connectDatabase, DatabaseTopologyError } from './db.js';
import { runReservationExpiry } from './modules/checkout/reservation-expiry.js';

function databaseStartupMessage(error: unknown) {
  if (error instanceof DatabaseTopologyError) return error.message;
  const code = error && typeof error === 'object' && 'code' in error ? error.code : undefined;
  if (code === 18 || code === 8000)
    return 'MongoDB authentication failed. Check the Atlas database user and password in MONGODB_URI.';
  if (code === 'ENOTFOUND' || code === 'ENODATA' || code === 'ECONNREFUSED')
    return 'MongoDB hostname lookup or connection failed. Check the cluster address and status.';
  if (error instanceof Error && error.name === 'MongoParseError')
    return 'MONGODB_URI is malformed. Use the Atlas driver connection string and percent-encode special characters in credentials.';
  if (error instanceof Error && error.name === 'MongooseServerSelectionError')
    return 'MongoDB connection timed out. Check the cluster status and add the Render service outbound IP ranges to the Atlas project IP access list.';
  return 'MongoDB connection failed. Check MONGODB_URI, the database user, and the Atlas project IP access list.';
}

async function main() {
  const config = readConfig();
  const demoCheckoutEnabled = config.DEMO_CHECKOUT_ENABLED === 'true';
  try {
    await connectDatabase(config.MONGODB_URI, config.NODE_ENV === 'production');
  } catch (error) {
    console.error(`API startup failed. ${databaseStartupMessage(error)}`);
    await mongoose.disconnect();
    process.exitCode = 1;
    return;
  }
  const safari = config.STORE_ONLY === 'true' ? undefined : (await import(
    new URL('../../safari/server/api.js', import.meta.url).href
  )) as { createApiApp: () => RequestHandler };
  const app = createApp({
    corsOrigin: config.CORS_ORIGIN,
    trustProxyHops: config.TRUST_PROXY_HOPS,
    checkoutEnabled: config.NODE_ENV !== 'production' || demoCheckoutEnabled,
    safariApi: safari?.createApiApp(),
    gemini: { apiKey: config.GEMINI_API_KEY, model: config.GEMINI_MODEL },
  });
  const serveSafariWeb = safari && process.argv.includes('--serve-safari-web');
  const safariWeb = serveSafariWeb ? (await import(
    new URL('../../safari/server/web.js', import.meta.url).href
  )) as {
    createSafariWeb(options: { dev: false }): Promise<{ handle: RequestListener }>;
    isSafariPageRequest(pathname: string): boolean;
  } : undefined;
  const safariPage = await safariWeb?.createSafariWeb({ dev: false });
  const onListen = () => console.log(`API listening on port ${config.PORT}`);
  const server = createServer((request, response) => {
    const pathname = request.url?.split('?', 1)[0] ?? '/';
    if (safariPage && safariWeb?.isSafariPageRequest(pathname)) {
      safariPage.handle(request, response);
      return;
    }
    app(request, response);
  });
  server.listen({ port: config.PORT, host: config.HOST }, onListen);
  const shutdownSignal = new AbortController();
  const expiry = demoCheckoutEnabled ? runReservationExpiry(shutdownSignal.signal) : undefined;
  if (demoCheckoutEnabled) console.log('Demo checkout and reservation expiry enabled.');
  function shutdown() {
    if (shutdownSignal.signal.aborted) return;
    shutdownSignal.abort();
    const timer = setTimeout(() => process.exit(1), 10_000).unref();
    server.close(() => {
      void Promise.resolve(expiry)
        .then(() => mongoose.disconnect())
        .then(() => {
          clearTimeout(timer);
          process.exit(0);
        });
    });
  }
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch(async (error: unknown) => {
  console.error(error instanceof ConfigurationError
    ? `API startup failed. ${error.message}`
    : 'API startup failed while loading services. Set STORE_ONLY=true for the store API deployment.');
  await mongoose.disconnect();
  process.exitCode = 1;
});
