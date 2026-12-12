'use client';
import { LoadingImage } from '@/shared/loading-image';
import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Minus, Plus } from 'lucide-react';
import { money, variantLabel, type Product } from '@/lib/types';
import { useStore } from './store-provider';
import { StoreDialog } from './store-dialog';
import { ProductStage } from './product-stage';
import { PurchaseTerms } from './purchase-terms';

export function ProductPurchase({
  product,
  onAdded,
  heading = 'h2',
  sizeId,
}: {
  product: Product;
  onAdded?: () => void;
  heading?: 'h1' | 'h2';
  sizeId?: string;
}) {
  const Heading = heading;
  const { addItem, ready, busy } = useStore();
  const [sku, setSku] = useState('');
  const [quantity, setQuantity] = useState(1);
  const variant =
    product.variants.find((v) => v.sku === sku) ??
    product.variants.find((v) => v.inStock) ??
    product.variants[0];
  return (
    <div className="ri-purchase">
      <Link href={`/products/${product.slug}`}>
        <Heading>{product.name}</Heading>
      </Link>
      <p className="ri-purchase-price">{variant ? money(variant.pricePaise) : 'Unavailable'}</p>
      <p className="ri-choice-label">
        Size: <strong>{variant ? variantLabel(variant) : 'Unavailable'}</strong>
      </p>
      <div className="ri-size-choices" id={sizeId} tabIndex={sizeId ? -1 : undefined}
        role="group" aria-label={`Choose ${product.name} size`}>
        {product.variants.map((v) => (
          <button
            key={v.sku}
            className={`${v.sku === variant?.sku ? 'selected' : ''} ${!v.inStock ? 'sold-out' : ''}`}
            aria-pressed={v.sku === variant?.sku}
            onClick={() => setSku(v.sku)}
          >
            {variantLabel(v)}
            {!v.inStock && <span className="sr-only">, sold out</span>}
          </button>
        ))}
      </div>
      <div className="ri-purchase-actions">
        <div className="ri-quantity">
          <button
            aria-label="Decrease quantity"
            disabled={quantity <= 1}
            onClick={() => setQuantity((q) => q - 1)}
          >
            <Minus size={15} />
          </button>
          <span>{quantity}</span>
          <button
            aria-label="Increase quantity"
            disabled={quantity >= 20}
            onClick={() => setQuantity((q) => q + 1)}
          >
            <Plus size={15} />
          </button>
        </div>
        <button
          className="ri-pill"
          disabled={!ready || busy || !variant?.inStock}
          onClick={async () => {
            if (variant && (await addItem(variant.sku, quantity))) onAdded?.();
          }}
        >
          {busy ? 'Adding…' : variant?.inStock ? 'Add to cart' : 'Sold out'}
        </button>
      </div>
      <PurchaseTerms />
      <Link className="ri-detail-link" href={`/products/${product.slug}`} onClick={onAdded}>
        View product details <ArrowRight size={16} />
      </Link>
    </div>
  );
}
export function QuickShop({
  product,
  open,
  close,
}: {
  product: Product;
  open: boolean;
  close: () => void;
}) {
  return (
    <StoreDialog open={open} close={close} title="Choose options">
      <div className="ri-quick-product">
        {open && product.images[0] && (
          <ProductStage className="ri-quick-photo" category={product.category}>
            <LoadingImage src={product.images[0]} alt={product.name} />
          </ProductStage>
        )}
        <ProductPurchase product={product} onAdded={close} />
      </div>
    </StoreDialog>
  );
}
