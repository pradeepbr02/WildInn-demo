import { absoluteUrl } from '@/lib/seo';

export function GET() {
  const paths = ['/store-sitemap.xml'];
  if (process.env.STORE_ONLY !== 'true') paths.push('/safari/sitemap.xml');
  const entries = paths
    .map((path) => `<sitemap><loc>${absoluteUrl(path)}</loc></sitemap>`)
    .join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</sitemapindex>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
}
