'use client';

import { useState, type CSSProperties } from 'react';
import { ChevronsLeftRight } from 'lucide-react';
import type { Product } from '@/lib/types';
import { LoadingImage } from '@/shared/loading-image';
import { ProductPurchase } from './quick-shop';
import { ScrollRevealSection } from './scroll-reveal-section';
import { useTouchSwipe } from './use-touch-swipe';
import styles from './store-apparel-showcase.module.css';

const poloViews = [
  { src: '/store-hero/each-one-counts-polo.webp', label: 'Front' },
  { src: '/field-rack/each-one-counts-side.webp', label: 'Side' },
  { src: '/lookbook/each-one-counts.webp', label: 'Worn' },
];

export function StoreApparelCompare() {
  const [split, setSplit] = useState(50);
  return (
    <ScrollRevealSection className={styles.compare} aria-labelledby="store-compare-title">
      <div className={styles.compareCopy}>
        <h2 id="store-compare-title">Glide Full Sleeve</h2>
        <p id="store-compare-help">Slide to compare the front and side views.</p>
      </div>
      <div className={styles.comparison} style={{ '--split': `${split}%` } as CSSProperties}>
        <div className={styles.front} aria-hidden="true"><img src="/field-rack/glide-front.webp" alt="" loading="lazy" /></div>
        <div className={styles.side} aria-hidden="true"><img src="/field-rack/glide-side.webp" alt="" loading="lazy" /></div>
        <span className={styles.frontLabel} aria-hidden="true">Front</span>
        <span className={styles.sideLabel} aria-hidden="true">Side</span>
        <span className={styles.divider} aria-hidden="true"><ChevronsLeftRight size={22} /></span>
        <input className={styles.slider} type="range" min={0} max={100} value={split}
          aria-label="Compare front and side views of the Glide Full Sleeve" aria-describedby="store-compare-help"
          aria-valuetext={`${split}% front view, ${100 - split}% side view`}
          onChange={event => setSplit(Number(event.target.value))} />
      </div>
    </ScrollRevealSection>
  );
}

export function StoreFeaturedProduct({ product }: { product: Product }) {
  const views = product.slug === 'each-one-counts-polo'
    ? poloViews
    : product.images.map((src, index) => ({ src, label: `Photo ${index + 1}` }));
  const [selected, setSelected] = useState(0);
  const active = Math.min(selected, views.length - 1);
  const view = views[active];
  const swipe = useTouchSwipe({
    enabled: views.length > 1,
    onStep: direction => setSelected(index => (Math.min(index, views.length - 1) + direction + views.length) % views.length),
  });

  return (
    <ScrollRevealSection className={styles.featured} aria-label="Featured apparel">
      {view && (
        <div className={styles.gallery}>
          <div className={styles.photo} {...swipe}>
            <LoadingImage key={view.src} src={view.src} alt={`${product.name} – ${view.label}`} loading="lazy" draggable={false} />
          </div>
          {views.length > 1 && <div className={styles.thumbs} role="group" aria-label={`${product.name} photos`}>
            {views.map(({ src, label }, index) => (
              <button type="button" key={src} aria-pressed={index === active} aria-label={`Show ${label.toLowerCase()} view`}
                onClick={() => setSelected(index)}>
                <img src={src} alt="" loading="lazy" />
                <span>{label}</span>
              </button>
            ))}
          </div>}
        </div>
      )}
      <div className={styles.purchase}>
        <ProductPurchase key={product.id} product={product} />
      </div>
    </ScrollRevealSection>
  );
}
