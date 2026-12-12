import { loadCatalog } from '@/lib/catalog';
import { absoluteUrl, categoryPath, productPath } from '@/lib/seo';

export async function GET() {
  const { categories, products, error } = await loadCatalog();
  if (error) return new Response('Sitemap temporarily unavailable', { status: 503 });
  const usedCategories = new Set(products.map((product) => product.category));
  const paths = [
    '/',
    '/store',
    '/shop',
    '/store/about',
    '/faq',
    ...categories
      .filter((category) => usedCategories.has(category.slug))
      .map((category) => categoryPath(category.slug)),
    ...products.map((product) => productPath(product.slug)),
  ];
  const entries = [...new Set(paths)].map((path) => `<url><loc>${absoluteUrl(path)}</loc></url>`);
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>`,
    {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=0, s-maxage=900',
      },
    },
  );
}
