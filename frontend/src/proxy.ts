import { NextResponse, type NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  if (process.env.STORE_ONLY === 'true') return new NextResponse(null, { status: 404 });
  const backend = process.env.BACKEND_URL ?? 'http://127.0.0.1:4000';
  const { pathname, search } = request.nextUrl;
  const path = pathname.startsWith('/api/') ? `/safari${pathname}` : pathname;
  const target = new URL(path, backend);
  target.search = search;

  // Safari uses its own admin header. Storefront sessions stay with the store gateway.
  const headers = new Headers(request.headers);
  headers.delete('cookie');
  headers.delete('authorization');
  return NextResponse.rewrite(target, { request: { headers } });
}

export const config = {
  matcher: [
    '/safari/api/:path*',
    '/api/packages',
    '/api/reels',
    '/api/checkout/:path*',
    '/api/admin/:path*',
  ],
};
