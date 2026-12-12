'use client';
import { LoadingImage } from '@/shared/loading-image';
import { useState } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { money, variantLabel, type Product } from '@/lib/types';
import { FoodVisual } from './food-visual';
import { QuickShop } from './quick-shop';
import { ProductStage } from './product-stage';
export function ProductCard({
  product,
  priority = false,
  media,
}: {
  product: Product;
  priority?: boolean;
  media?: { className: string; image?: string };
}) {
  const [open, setOpen] = useState(false);
  const [loadedAlternate, setLoadedAlternate] = useState('');
  const first = product.variants.find((v) => v.inStock) ?? product.variants[0];
  const available = product.variants.some((v) => v.inStock);
  return (
    <article className="ri-card">
      <ProductStage className={`ri-card-media ${media?.className ?? ''}`} category={product.category}>
        <Link href={`/products/${product.slug}`} aria-label={`View ${product.name}`}>
          <FoodVisual category={product.category} image={media?.image ?? product.images[0]} alt={product.name} priority={priority} />
          {product.images[1] && (
            <LoadingImage className="ri-card-alternate" src={product.images[1]} alt="" loading="lazy"
              data-ready={loadedAlternate === product.images[1] || undefined}
              onLoad={() => setLoadedAlternate(product.images[1])} />
          )}
        </Link>
        {!available && <span className="ri-card-badge">Sold out</span>}
        {product.imageNote && <span className="ri-card-note">{product.imageNote}</span>}
        <button
          className="ri-quick-button"
          aria-label={`Choose options for ${product.name}`}
          onClick={() => setOpen(true)}
          disabled={!available}
        >
          <span>Choose options</span>
          <Plus size={20} />
        </button>
      </ProductStage>
      <div className="ri-card-info">
        <h3>
          <Link href={`/products/${product.slug}`}>{product.name}</Link>
        </h3>
        <p>{first ? money(first.pricePaise) : 'Unavailable'}</p>
        <button
          className="ri-card-size-link"
          onClick={() => setOpen(true)}
          aria-label={`View sizes for ${product.name}`}
        >
          {product.variants.length > 1
            ? `${product.variants.length} sizes available`
            : first
              ? variantLabel(first)
              : 'Unavailable'}{' '}
          <span>+</span>
        </button>
      </div>
      <QuickShop product={product} open={open} close={() => setOpen(false)} />
    </article>
  );
}
