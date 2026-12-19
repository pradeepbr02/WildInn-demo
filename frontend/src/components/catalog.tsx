'use client';
import { LoadingImage } from '@/shared/loading-image';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, Columns2, Grid3X3, Plus, RefreshCw, SlidersHorizontal, Truck } from 'lucide-react';
import { useStore } from './store-provider';
import {
  apparelCollectionKeys,
  apparelCollections,
  apparelCollectionProducts,
  shopCollectionPath,
  type ApparelCollection,
} from '@/lib/apparel-collections';
import { selectShopProducts, shopSortOptions } from '@/lib/shop-catalog';
import { collectionDescription } from '@/lib/seo';
import { FoodVisual } from './food-visual';
import { ProductCard } from './product-card';
export { FoodVisual } from './food-visual';
export { ProductCard } from './product-card';
import { StoreDialog } from './store-dialog';
import { ProductPurchase } from './quick-shop';
import { LazyProductGrid } from './lazy-product-grid';
import { ProductStage } from './product-stage';

import { isShirtCategory, type Product } from '@/lib/types';
import './collection-grid.css';

export function CatalogError() {
  const { catalogError, reloadCatalog } = useStore();
  if (!catalogError) return null;
  return (
    <div className="error-panel" role="alert">
      <p>{catalogError}</p>
      <button className="button secondary" onClick={() => void reloadCatalog()}>
        <RefreshCw size={16} /> Try again
      </button>
    </div>
  );
}

export { WildHome as Home } from './wild-home';

export function Shop({
  category,
  collection,
  query,
}: {
  category: string;
  collection?: ApparelCollection;
  query: string;
}) {
  const { products, categories, catalogError } = useStore();
  const router = useRouter();
  const [sort, setSort] = useState('featured');
  const [inStock, setInStock] = useState(false);
  const [min, setMin] = useState('');
  const [max, setMax] = useState('');
  const [filters, setFilters] = useState(false);
  const [compact, setCompact] = useState(false);
  const collectionInfo = collection && apparelCollections[collection];
  const availableProducts = collection ? apparelCollectionProducts(products, collection) : products;
  const availableCategories = collection
    ? categories.filter((item) => isShirtCategory(item.slug))
    : categories;
  const filtered = selectShopProducts(
    availableProducts,
    availableCategories,
    category,
    query,
    sort,
  ).filter(
    (p) =>
      (!inStock || p.variants.some((v) => v.inStock)) &&
      (!min || (p.variants[0]?.pricePaise ?? 0) >= Number(min) * 100) &&
      (!max || (p.variants[0]?.pricePaise ?? 0) <= Number(max) * 100),
  );
  const selectedCategory = availableCategories.find((item) => item.slug === category);
  const categoryCounts = new Map<string, number>();
  for (const product of availableProducts) {
    categoryCounts.set(product.category, (categoryCounts.get(product.category) ?? 0) + 1);
  }
  const title = query
    ? `Search results for “${query}”`
    : (collectionInfo?.title ?? selectedCategory?.name ?? 'Wildlife collection');
  const description = collectionInfo?.description ??
    (selectedCategory ? collectionDescription(selectedCategory) : undefined);
  const controls = (
    <>
      <label className="ri-stock-filter">
        <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} />
        <span />
        In stock only
      </label>
      <label className="ri-filter-field">
        Category
        <select
          aria-label="Category"
          value={category}
          onChange={(e) => router.push(shopCollectionPath(collection, e.target.value))}
        >
          <option value="">All categories</option>
          {availableCategories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <div className="ri-price-fields">
        <label>
          From ₹
          <input
            aria-label="Minimum price"
            type="number"
            min="0"
            value={min}
            onChange={(e) => setMin(e.target.value)}
          />
        </label>
        <label>
          To ₹
          <input
            aria-label="Maximum price"
            type="number"
            min="0"
            value={max}
            onChange={(e) => setMax(e.target.value)}
          />
        </label>
      </div>
      <button
        className="ri-detail-link"
        onClick={() => {
          setMin('');
          setMax('');
          setInStock(false);
        }}
      >
        Clear filters
      </button>
    </>
  );
  return (
    <>
      <section className="ri-section ri-shop ri-category-shop collection-catalogue" data-compact={compact}>
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href="/store">Home</Link>
          <span>/</span>
          <Link href="/shop">Products</Link>
          {(category || collection || query) && (
            <>
              <span>/</span>
              <span aria-current="page">{title}</span>
            </>
          )}
        </nav>
        <header className="ri-collection-heading">
          <h1>{title}</h1>
          {!query && description && <p>{description}</p>}
        </header>
        <div className="collection-layout">
          <aside className="collection-index">
            <h2>Collections</h2>
            <nav className="collection-links" aria-label="Browse collections and categories">
              <Link href="/shop" aria-current={!category && !collection ? 'page' : undefined}>
                All products <small>{products.length}</small>
              </Link>
              {apparelCollectionKeys.map((key) => (
                <Link
                  key={key}
                  href={shopCollectionPath(key)}
                  aria-current={collection === key && !category ? 'page' : undefined}
                  prefetch={false}
                >
                  {apparelCollections[key].label}
                </Link>
              ))}
              {availableCategories.map((c) => (
                <Link
                  key={c.id}
                  href={shopCollectionPath(collection, c.slug)}
                  aria-current={category === c.slug ? 'page' : undefined}
                >
                  {c.name} <small>{categoryCounts.get(c.slug) ?? 0}</small>
                </Link>
              ))}
            </nav>
          </aside>
          <div className="collection-results">
            <div className="collection-tools">
              <p className="collection-count" role="status">
                {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
              </p>
              <div className="ri-category-controls">
                <button className="ri-category-filter" onClick={() => setFilters(true)}>
                  <SlidersHorizontal size={16} /> Filters{inStock || min || max ? ' •' : ''}
                </button>
                <label className="ri-sort-label">
                  <select
                    aria-label="Sort products"
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                  >
                    {shopSortOptions.map((o) => (
                      <option value={o.value} key={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="collection-view" role="group" aria-label="Grid layout">
                  <button type="button" title="Gallery view" aria-label="Gallery view" aria-pressed={!compact} onClick={() => setCompact(false)}><Columns2 size={17} /></button>
                  <button type="button" title="Compact view" aria-label="Compact view" aria-pressed={compact} onClick={() => setCompact(true)}><Grid3X3 size={17} /></button>
                </div>
              </div>
            </div>
            <CatalogError />
            <LazyProductGrid
              key={JSON.stringify([collection, category, query, sort, inStock, min, max])}
              products={filtered}
              categories={availableCategories}
              grouped={sort === 'category' || sort === 'category-desc'}
            />
            {!filtered.length && !catalogError && (
              <div className="empty-state">
                <h2>No products found</h2>
                <p>Try a different search or clear your filters.</p>
                <Link
                  href="/shop"
                  className="ri-pill"
                  onClick={() => {
                    setMin('');
                    setMax('');
                    setInStock(false);
                  }}
                >
                  View all products
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>
      <StoreDialog open={filters} close={() => setFilters(false)} title="Filters" side="left">
        <div className="ri-filter-panel">
          {controls}
          <button className="ri-pill" onClick={() => setFilters(false)}>
            View {filtered.length} products
          </button>
        </div>
      </StoreDialog>
    </>
  );
}

function ProductPhotos({ product }: { product: Product }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const photos = product.images;
  const currentIndex = photos[index] ? index : 0;
  const photo = photos[currentIndex];
  const caption =
    photo && currentIndex === 0 && product.imageNote
      ? product.imageNote
      : photo
        ? product.name
        : 'Illustrative category image';

  return (
    <div
      className={`product-photos ${product.imagePresentation === 'package-scene' ? 'product-photos-wide' : ''}`}
    >
      <ProductStage className="detail-visual" category={product.category}>
        <FoodVisual category={product.category} image={photo} alt={caption} priority />
        <button
          className="ri-photo-zoom"
          aria-label={`Zoom ${product.name}`}
          onClick={() => setZoom(true)}
        >
          <Plus size={20} />
        </button>
      </ProductStage>
      <StoreDialog open={zoom} close={() => setZoom(false)} title={product.name}>
        <div className="ri-zoom-photo">
          <LoadingImage className="ri-zoom-image" src={photo} alt={caption} />
        </div>
      </StoreDialog>
      {photos.length > 1 && (
        <div className="photo-options" role="group" aria-label={`Photos of ${product.name}`}>
          {photos.map((src, i) => (
            <button
              type="button"
              key={src}
              aria-label={`View photo ${i + 1} of ${product.name}`}
              aria-pressed={currentIndex === i}
              onClick={() => setIndex(i)}
            >
              <LoadingImage src={src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProductDetail({ product }: { product: Product }) {
  const { slug } = product;
  const { products, categories } = useStore();
  const category = categories.find((item) => item.slug === product.category);
  return (
    <section className="container section">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/store">Wildlife Shop</Link>
        <span>/</span>
        <Link href="/shop">Products</Link>
        {category && (
          <>
            <span>/</span>
            <Link href={`/shop?category=${encodeURIComponent(category.slug)}`}>{category.name}</Link>
          </>
        )}
        <span>/</span>
        <span aria-current="page">{product.name}</span>
      </nav>
      <div className="product-detail">
        <ProductPhotos key={product.id} product={product} />
        <div className="detail-copy">
          <ProductPurchase key={product.id} product={product} heading="h1" />
          <div className="ri-product-description">
            <p>{product.description}</p>
            <p>
              <Truck size={17} /> Free shipping from ₹999
            </p>
            <details>
              <summary>Materials & care</summary>
              <p>
                {product.ingredients?.join(', ') ||
                  'Final material specifications will be confirmed before sales open.'}
              </p>
              <p>
                {product.allergens?.join(', ') || 'Follow the care label included with your item.'}
              </p>
            </details>
            <details>
              <summary>Our seed-pack promise</summary>
              <p>
                One seed pack with each fulfilled order. Preview orders do not take payment or
                dispatch products or seeds.
              </p>
            </details>
            <details>
              <summary>Shipping & returns</summary>
              <p>
                Shipping within India is ₹59, free from ₹999. Payments and delivery booking are
                currently in preview. Final return terms will be confirmed before sales open.
              </p>
              <Link href="/faq">Shipping & FAQs</Link>
            </details>
          </div>
        </div>
      </div>

      <div className="section-heading related-heading">
        <div>
          <div className="eyebrow">KEEP EXPLORING</div>
          <h2>More from the wild.</h2>
        </div>
        <Link className="text-link" href="/shop">
          Explore all <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="product-grid">
        {products
          .filter((p) => p.slug !== slug && p.category === product.category)
          .slice(0, 4)
          .map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
      </div>
    </section>
  );
}
