import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { safariDocument, safariSearchPage, safariSitemap } from './search-html.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const mount = '/safari';

export function isSafariPageRequest(pathname) {
  return (
    pathname === mount ||
    (pathname.startsWith(mount + '/') &&
      pathname !== mount + '/api' &&
      !pathname.startsWith(mount + '/api/'))
  );
}

export async function createSafariWeb({ dev, server }) {
  const app = express();
  app.disable('x-powered-by');
  app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.set('X-Frame-Options', 'DENY');

    next();
  });

  app.get('/safari/sitemap.xml', (_req, res) => {
    res.type('application/xml').send(safariSitemap());
  });

  function seoRoutes(readTemplate) {
    app.get(/^\/safari(?:\/[a-z0-9-]+)*\/?$/i, async (req, res, next) => {
      try {
        const path = req.path.replace(/\/$/, '');
        const page = safariSearchPage(path);
        const admin = path === '/safari/admin';
        if ((page || admin) && path !== req.path) {
          return res.redirect(308, path + req.url.slice(req.path.length));
        }
        if (!page) res.set('X-Robots-Tag', 'noindex');
        const template = await readTemplate(req.originalUrl);
        res
          .status(page || admin ? 200 : 404)
          .type('html')
          .send(safariDocument(template, path, page));
      } catch (error) {
        next(error);
      }
    });
  }

  if (dev) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      root,
      server: { middlewareMode: true, hmr: { server, path: '__vite_hmr' } },
    });
    seoRoutes(async (url) =>
      vite.transformIndexHtml(url, await readFile(join(root, 'index.html'), 'utf8')),
    );
    app.use(vite.middlewares);
    return { handle: app, close: () => vite.close() };
  }

  const dist = join(root, 'dist');
  const template = await readFile(join(dist, 'index.html'), 'utf8').catch(() => {
    throw new Error('Build the shared Wild Inn frontend before starting it.');
  });
  seoRoutes(async () => template);
  app.use(mount, express.static(dist, { index: false, maxAge: '1h', redirect: false }));
  return { handle: app, close: async () => {} };
}
