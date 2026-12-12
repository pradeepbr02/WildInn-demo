import { createServer } from 'node:http';
import next from 'next';
import { createSafariWeb, isSafariPageRequest } from '../safari/server/web.js';

const dev = process.argv.includes('--dev');
process.env.NODE_ENV ??= dev ? 'development' : 'production';
const hostname = process.env.HOST ?? (dev ? 'localhost' : '0.0.0.0');
const port = Number(process.env.PORT ?? 3000);
const server = createServer();
const app = next({ dev, dir: import.meta.dirname, hostname, port, httpServer: server });

await app.prepare();
const handleStorefront = app.getRequestHandler();
const safari = await createSafariWeb({ dev, server });

server.on('request', (request, response) => {
  const pathname = (request.url ?? '/').split('?', 1)[0];
  if (isSafariPageRequest(pathname)) {
    safari.handle(request, response);
    return;
  }
  void handleStorefront(request, response).catch((error) => {
    console.error('Wild Inn web request failed:', error.name);
    if (response.headersSent) response.destroy();
    else response.writeHead(500).end('Internal Server Error');
  });
});

server.listen(port, hostname, () => {
  console.log(`Wild Inn shop and Safari listening on http://${hostname}:${port}`);
});

async function stop() {
  server.close();
  await Promise.allSettled([app.close(), safari.close()]);
}

process.once('SIGINT', stop);
process.once('SIGTERM', stop);
