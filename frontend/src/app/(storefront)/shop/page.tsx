import { Shop } from '@/components/catalog';
import { JsonLd } from '@/components/json-ld';
import { apparelCollections, parseApparelCollection, shopCollectionPath } from '@/lib/apparel-collections';
import { loadCatalog } from '@/lib/catalog';
import { breadcrumbs, categoryPath, collectionDescription, pageMetadata } from '@/lib/seo';

type Props = {
  searchParams: Promise<{ category?: string | string[]; collection?: string | string[]; q?: string | string[] }>;
};

export async function generateMetadata({ searchParams }: Props) {
  const { category: slug, collection, q } = await searchParams;
  if (q !== undefined) return { title: 'Shop Search', robots: { index: false, follow: true } };
  const apparel = parseApparelCollection(collection);
  if (apparel) {
    const { title, description, image } = apparelCollections[apparel];
    const metadata = pageMetadata(title, description, shopCollectionPath(apparel), image);
    return slug === undefined ? metadata : { ...metadata, robots: { index: false, follow: true } };
  }
  if (typeof slug === 'string') {
    const { categories, products, error } = await loadCatalog();
    if (error) throw new Error('Shop categories temporarily unavailable');
    const category = categories.find((item) => item.slug === slug);
    const product = products.find((item) => item.category === slug);
    if (category && product) {
      return pageMetadata(
        `Wildlife ${category.name} & Safari Gifts`,
        collectionDescription(category),
        categoryPath(category.slug),
        category.image ?? product.images[0],
      );
    }
  }
  const metadata = pageMetadata(
    'Shop Wildlife Souvenirs, Gifts & Apparel in India',
    'Browse Wildinn’s wildlife souvenirs and safari-inspired apparel, including tiger T-shirts, fridge magnets, keychains, caps and bottles.',
    '/shop',
  );
  return slug === undefined && collection === undefined
    ? metadata
    : { ...metadata, robots: { index: false, follow: true } };
}

export default async function Page({ searchParams }: Props) {
  const { category: slug, collection, q } = await searchParams;
  const apparel = parseApparelCollection(collection);
  const { categories } = await loadCatalog();
  const category = categories.find((item) => item.slug === slug);
  const trail = [
    { name: 'Wildlife Shop', path: '/store' },
    { name: 'Products', path: '/shop' },
  ];
  if (apparel) trail.push({ name: apparelCollections[apparel].title, path: shopCollectionPath(apparel) });
  if (category) trail.push({ name: category.name, path: shopCollectionPath(apparel, category.slug) });
  return (
    <>
      {q === undefined && <JsonLd nodes={[breadcrumbs(trail)]} />}
      <Shop
        category={typeof slug === 'string' ? slug : ''}
        collection={apparel}
        query={typeof q === 'string' ? q : ''}
      />
    </>
  );
}
