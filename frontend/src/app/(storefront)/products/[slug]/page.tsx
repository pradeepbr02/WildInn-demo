import { notFound } from 'next/navigation';
import { ProductDetail } from '@/components/catalog';
import { JsonLd } from '@/components/json-ld';
import { loadCatalog, loadProduct } from '@/lib/catalog';
import { absoluteUrl, breadcrumbs, categoryPath, pageMetadata, productPath } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const product = await loadProduct(slug);
  if (!product) notFound();
  return pageMetadata(
    product.name,
    product.description ||
      `Explore ${product.name} from the Wild Inn wildlife souvenir collection.`,
    productPath(product.slug),
    product.images[0],
  );
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const [product, { categories }] = await Promise.all([loadProduct(slug), loadCatalog()]);
  if (!product) notFound();
  const path = productPath(product.slug);
  const category = categories.find((item) => item.slug === product.category);
  const trail = [
    { name: 'Wildlife Shop', path: '/store' },
    { name: 'Products', path: '/shop' },
  ];
  if (category) trail.push({ name: category.name, path: categoryPath(category.slug) });
  trail.push({ name: product.name, path });
  return (
    <>
      <JsonLd
        nodes={[
          breadcrumbs(trail),
          {
            '@type': 'Product',
            '@id': absoluteUrl(`${path}#product`),
            url: absoluteUrl(path),
            name: product.name,
            description: product.description || undefined,
            image: product.images.map(absoluteUrl),
            category: category?.name,
            brand: { '@type': 'Brand', name: 'Wild Inn' },
          },
        ]}
      />
      <ProductDetail key={slug} product={product} />
    </>
  );
}
