import { isShirtCategory, type Product } from './types';

export const apparelCollections = {
  men: {
    label: 'Men',
    title: 'Men’s apparel',
    description: 'Wildlife-inspired tees, polos and long-sleeve layers from the Wildinn collection.',
    image: '/lookbook/glide.webp',
    featured: 'glide-full-sleeve',
  },
  women: {
    label: 'Women',
    title: 'Women’s apparel',
    description: 'Graphic tees, polos and trail layers inspired by India’s wildlife.',
    image: '/lookbook/tiger-trails.webp',
    featured: 'tiger-trails-tee',
  },
} as const;

export type ApparelCollection = keyof typeof apparelCollections;
export const apparelCollectionKeys = ['men', 'women'] as const;

export function parseApparelCollection(value: string | string[] | undefined) {
  return value === 'men' || value === 'women' ? value : undefined;
}

export function shopCollectionPath(collection?: ApparelCollection, category?: string) {
  const params = new URLSearchParams();
  if (collection) params.set('collection', collection);
  if (category) params.set('category', category);
  const query = params.toString();
  return query ? `/shop?${query}` : '/shop';
}

export function apparelCollectionProducts(products: Product[], collection: ApparelCollection) {
  const featured = apparelCollections[collection].featured;
  return products
    .filter((product) => isShirtCategory(product.category))
    .sort((a, b) => Number(b.slug === featured) - Number(a.slug === featured));
}
