import type { Metadata } from 'next';

export const siteOrigin = process.env.STORE_ONLY === 'true'
  ? new URL(process.env.APP_ORIGIN ?? 'http://localhost:3000').origin
  : 'https://wildinn.in';
export const absoluteUrl = (path: string) => new URL(path, siteOrigin).href;
export const categoryPath = (slug: string) => `/shop?category=${encodeURIComponent(slug)}`;
export const productPath = (slug: string) => `/products/${encodeURIComponent(slug)}`;

const collectionDescriptions: Record<string, string> = {
  tshirts:
    'Explore wildlife-themed T-shirts inspired by India’s tigers, forests and safari trails.',
  'full-sleeve':
    'Browse full-sleeve wildlife T-shirts inspired by forest birdlife and outdoor trails.',
  'regular-tshirt':
    'Browse short-sleeved wildlife tees and polos with tiger and forest-inspired artwork.',
  'fridge-magnets':
    'Discover Indian wildlife fridge magnets for your kitchen, souvenir collection or gift bag.',
  'key-chains':
    'Find wildlife keychains inspired by forest trails for your keys, backpack or safari gift.',
  caps: 'Explore wildlife-themed caps for safari days, outdoor trips and everyday wear.',
  'water-bottles': 'Discover wildlife-themed water bottles for travel, trails and everyday use.',
};

export function collectionDescription(category: { slug: string; name: string }) {
  return (
    collectionDescriptions[category.slug] ??
    `Explore ${category.name.toLowerCase()} inspired by Indian wildlife and safari trails.`
  );
}

export function pageMetadata(
  title: string,
  description: string,
  path: string,
  image = '/entry/shop-tiger.webp',
): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      images: [image],
      siteName: path === '/' ? 'Wild Inn' : 'Wildinn',
      type: 'website',
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(({ name, path }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: absoluteUrl(path),
    })),
  };
}
