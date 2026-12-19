import type { NextConfig } from 'next';
const storeOnly = process.env.STORE_ONLY === 'true';
const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  // Keep the frontend root explicit now that tooling also has a root lockfile.
  turbopack: { root: import.meta.dirname },
  // Avoid reusing persisted dev state after a Turbopack panic.
  experimental: { turbopackFileSystemCacheForDev: false },
  // Originals live in object storage. Do not create local optimizer image files.
  images: { unoptimized: true },
  async redirects() {
    if (storeOnly) return [{ source: '/', destination: '/store', permanent: false }];
    return [
      '/experiences/:path*',
      '/about',
      '/contact',
      '/gallery',
      '/reels/:path*',
      '/img/:path*',
      '/video/:path*',
    ].map((source) => ({
      source,
      destination: `/safari${source}`,
      permanent: true,
    }));
  },
  async headers() {
    return [
      {
        source: '/entry/landing-v1/:asset',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/fonts/Inter-normal.woff2',
        // The standalone review wheel loads the public font from a sandboxed frame.
        headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }],
      },
      ...['/admin', '/account', '/cart', '/checkout', '/orders'].map((path) => ({
        source: `${path}/:path*`,
        headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
      })),
      {
        source: '/:path*',
        headers: [
          ...(process.env.STORE_PREVIEW === 'true' ? [{ key: 'X-Robots-Tag', value: 'noindex' }] : []),
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
        ],
      },
    ];
  },
};
export default config;
