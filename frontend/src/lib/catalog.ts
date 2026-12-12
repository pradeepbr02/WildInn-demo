import type { Category, Product } from './types';
import { collectCatalog } from './catalog-pages';
import { cache } from 'react';

const backend = process.env.BACKEND_URL ?? 'http://127.0.0.1:4000';

export const loadProduct = cache(async (slug: string): Promise<Product | null> => {
  if (slug.length > 100 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;
  const response = await fetch(`${backend}/api/v1/products/${encodeURIComponent(slug)}`, {
    cache: 'no-store',
    signal: AbortSignal.timeout(7000),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error('Product catalog unavailable');
  return (await response.json()).data;
});

export const loadCatalog = cache(
  async (): Promise<{
    products: Product[];
    categories: Category[];
    error: string | null;
  }> => {
    try {
      const responses = await Promise.all([
        fetch(`${backend}/api/v1/products?limit=40`, {
          cache: 'no-store',
          signal: AbortSignal.timeout(7000),
        }),
        fetch(`${backend}/api/v1/categories`, {
          cache: 'no-store',
          signal: AbortSignal.timeout(7000),
        }),
      ]);
      if (responses.some((r) => !r.ok)) throw new Error('Unavailable');
      const [products, categories] = await Promise.all(responses.map((r) => r.json()));
      const allProducts = await collectCatalog(products, async (page) => {
        const response = await fetch(`${backend}/api/v1/products?limit=40&page=${page}`, {
          cache: 'no-store',
          signal: AbortSignal.timeout(7000),
        });
        if (!response.ok) throw new Error('Catalog unavailable');
        return response.json();
      });
      return { products: allProducts, categories: categories.data, error: null };
    } catch {
      return {
        products: [],
        categories: [],
        error: 'Our collection is taking a moment to load. Please try again.',
      };
    }
  },
);
