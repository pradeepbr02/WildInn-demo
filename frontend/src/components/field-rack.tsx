'use client';

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { LoadingImage } from '@/shared/loading-image';
import { money, type Product } from '@/lib/types';
import { ProductPurchase } from './quick-shop';
import { StoreDialog } from './store-dialog';
import { useTouchSwipe } from './use-touch-swipe';
import styles from './field-rack.module.css';

type RackView = 'Front' | 'Side' | 'Back';
type RackTap = { slug: string; handled: boolean };
type RackPiece = { slug: string; name: string; art: string } & (
  { kind: 'shirt'; product?: Product } |
  { kind: 'cap' | 'keychains'; description: string }
);

const garments = [
  { slug: 'glide-full-sleeve', art: 'glide', name: 'Glide Full Sleeve' },
  { slug: 'tiger-trails-tee', art: 'tiger-trails-wild-inn', name: 'Tiger Trails Tee' },
  { slug: 'each-one-counts-polo', art: 'each-one-counts', name: 'Each One Counts Polo' },
];

const cap: RackPiece = {
  kind: 'cap',
  slug: 'tiger-camp-cap',
  name: 'Tiger Camp Cap',
  art: 'tiger-camp-cap',
  description: 'A washed forest-green cap with a gold-thread Bengal tiger embroidered above the curved brim.',
};

const keychains: RackPiece = {
  kind: 'keychains',
  slug: 'wild-trail-keychains',
  name: 'Wild Trail Keychains',
  art: 'wild-trail-keychains',
  description: 'An elephant and a leopard in soft enamel, hanging from individual antique-brass rings.',
};

export function fieldRackProducts(products: Product[]) {
  return garments.flatMap(({ slug, art }) => {
    const product = products.find(item => item.slug === slug);
    return product ? [{ product, art }] : [];
  });
}

function rackImage(art: string, view = 'front') {
  return `/field-rack/${art}-${view}.webp`;
}

export function FieldRack({
  shirts,
  presentation = 'forest',
  onPreviewChange,
}: {
  shirts: ReturnType<typeof fieldRackProducts>;
  presentation?: 'forest' | 'store';
  onPreviewChange?: (garment: HTMLElement | null) => void;
}) {
  const store = presentation === 'store';
  const pieces: RackPiece[] = store ? garments.map(garment => {
    const product = shirts.find(shirt => shirt.product.slug === garment.slug)?.product;
    return { ...garment, kind: 'shirt', product, name: product?.name ?? garment.name };
  }) : [
    ...shirts.map(({ art, product }) => ({ kind: 'shirt' as const, slug: product.slug, name: product.name, art, product })),
    cap, keychains,
  ];
  const [previewed, setPreviewed] = useState<string>();
  const [selected, select] = useState<string>();
  const [view, setView] = useState<RackView>('Front');
  const [inView, setInView] = useState(false);
  const gestureHint = useId();
  const rack = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ id: number; x: number; y: number } | null>(null);
  const touchFocused = useRef<string | undefined>(undefined);
  const touchTap = useRef<RackTap | null>(null);
  const mouseDragEnded = useRef(false);
  const tapFallback = useRef<number>(0);
  useEffect(() => () => window.clearTimeout(tapFallback.current), []);
  useEffect(() => {
    const element = rack.current;
    if (!element || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.intersectionRatio >= .45);
    }, { threshold: .45 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const count = pieces.length;
  const current = pieces.findIndex(({ slug }) => slug === selected);
  const active = pieces[current];
  const hovered = pieces.findIndex(({ slug }) => slug === previewed);
  const presented = hovered < 0 ? Math.floor((store ? pieces.length : shirts.length) / 2) : hovered;
  const featured = store ? pieces[presented] : undefined;
  const featuredVariants = featured?.kind === 'shirt' ? featured.product?.variants : undefined;
  const featuredPrice = featuredVariants?.find(variant => variant.inStock) ?? featuredVariants?.[0];
  const backPhoto = active?.kind === 'shirt' && active.slug === 'each-one-counts-polo' ? active.product?.images[1] : undefined;
  const views: RackView[] = backPhoto ? ['Front', 'Side', 'Back'] : ['Front', 'Side'];
  const spotlight = store && hovered !== -1 && !selected;
  useEffect(() => {
    const garment = spotlight
      ? rack.current?.querySelector<HTMLElement>('[data-presented="true"] [data-rack-garment]')
      : null;
    onPreviewChange?.(garment ?? null);
  }, [onPreviewChange, previewed, spotlight]);
  const detailSwipe = useTouchSwipe({ enabled: Boolean(active) && count > 1, allowMouse: true, onStep: move });
  const rackSwipe = useTouchSwipe({
    enabled: count > 1,
    allowMouse: true,
    allowButtons: true,
    onStep: (direction, pointerType) => {
      const next = pieces[(presented + direction + count) % count]?.slug;
      touchFocused.current = store && pointerType === 'touch' ? next : undefined;
      setPreviewed(next);
    },
  });

  function show(slug: string) {
    select(slug);
    setView('Front');
  }

  function previewWithMouse(event: PointerEvent<HTMLButtonElement>, slug: string) {
    if (event.pointerType !== 'mouse' || event.buttons) return;
    if (event.type === 'pointermove') mouseDragEnded.current = false;
    // Pointer capture can generate an enter event when a drag ends.
    if (!mouseDragEnded.current && previewed !== slug) setPreviewed(slug);
  }

  function activateTap(tap: RackTap) {
    if (tap.handled) return;
    tap.handled = true;
    window.clearTimeout(tapFallback.current);
    if (touchFocused.current === tap.slug) {
      touchFocused.current = undefined;
      show(tap.slug);
    } else {
      touchFocused.current = tap.slug;
      setPreviewed(tap.slug);
    }
  }

  function move(direction: number) {
    const next = pieces[(current + direction + count) % count];
    if (next) show(next.slug);
  }

  function navigate(event: KeyboardEvent<HTMLElement>) {
    if (count < 2 || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
    event.preventDefault();
    move(event.key === 'ArrowRight' ? 1 : -1);
  }

  const rackTitle = store ? 'Shop the rack' : 'From the rack';
  return (
    <>
      <div ref={rack} className={`${styles.rack} ${store ? styles.storeRack : ''}`} data-field-rack data-nudge={inView && !active ? '' : undefined}
        data-rack-spotlight={spotlight || undefined}
        role="group" aria-label={store ? 'Wild Inn apparel rack' : 'Field Essentials rack'} aria-describedby={gestureHint}
        style={{ '--light-x': `${((presented + .5) / count) * 100}%` } as CSSProperties}
        onPointerUpCapture={event => {
          if (event.pointerType === 'mouse') {
            mouseDragEnded.current = event.currentTarget.hasAttribute('data-swiping');
          }
        }}
        onPointerLeave={event => {
          if (event.pointerType === 'mouse') {
            mouseDragEnded.current = false;
            if (!store) setPreviewed(undefined);
          }
        }}
        {...rackSwipe}>
        {!store && <picture className={styles.clearing} aria-hidden="true">
          <source media="(max-width: 650px)" srcSet="/field-rack/clearing-portrait.webp" />
          <img src="/field-rack/clearing.webp" alt="" loading="lazy" decoding="async" />
        </picture>}
        {!store && <div className={styles.sunlight} aria-hidden="true" />}
        {store ? <div className={styles.rail} aria-hidden="true" /> : (
          <LoadingImage className={styles.branch} src="/field-rack/branch.webp" alt="" loading="lazy"
            decoding="async" draggable={false} pendingIndicator={false} />
        )}
        <div className={styles.slots} style={{ '--rack-count': count } as CSSProperties}>
          {pieces.map((piece, index) => {
            const { art, slug, name, kind } = piece;
            const variants = piece.kind === 'shirt' ? piece.product?.variants ?? [] : [];
            const price = variants.find(variant => variant.inStock) ?? variants[0];
            return (
              <button key={slug} type="button" className={styles.slot} data-rack-piece={kind}
                data-presented={index === presented}
                aria-label={`${kind === 'shirt' && piece.product ? 'Shop' : 'View'} ${name}`}
                aria-describedby={`${gestureHint}-${slug}`}
                aria-haspopup="dialog"
                onPointerEnter={event => previewWithMouse(event, slug)}
                onPointerMove={event => previewWithMouse(event, slug)}
                onFocus={() => setPreviewed(slug)}
                onBlur={() => { if (!store) setPreviewed(undefined); }}
                onPointerDown={event => {
                  if (!event.isPrimary) return;
                  window.clearTimeout(tapFallback.current);
                  touchTap.current = null;
                  if (event.pointerType !== 'touch') return;
                  touchStart.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
                }}
                onPointerUp={event => {
                  const start = touchStart.current;
                  if (start?.id !== event.pointerId) return;
                  touchStart.current = null;
                  if (Math.hypot(event.clientX - start.x, event.clientY - start.y) < 8) {
                    const tap = { slug, handled: false };
                    touchTap.current = tap;
                    // The first tap can reveal the front immediately. Prefer native click when opening
                    // the modal so the synthesized touch click cannot hit the newly opened backdrop.
                    if (touchFocused.current !== slug) activateTap(tap);
                    else tapFallback.current = window.setTimeout(() => activateTap(tap), 150);
                  }
                }}
                onPointerCancel={() => { touchStart.current = null; }}
                onKeyDown={event => {
                  const slots = event.currentTarget.parentElement;
                  if (count < 2 || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
                  event.preventDefault();
                  const direction = event.key === 'ArrowRight' ? 1 : -1;
                  const next = (index + direction + count) % count;
                  const button = slots?.querySelectorAll<HTMLButtonElement>('[data-rack-piece]')[next];
                  button?.focus();
                }}
                onClick={event => {
                  const tap = touchTap.current;
                  if (event.detail > 0 && tap?.slug === slug) {
                    activateTap(tap);
                    return;
                  }
                  touchFocused.current = undefined;
                  show(slug);
                }}>
                <span className={styles.hanger} data-rack-garment aria-hidden="true" style={{
                  '--rack-sheen-front': `url(${rackImage(art, kind === 'keychains' ? 'side' : 'front')})`,
                  '--rack-sheen-side': `url(${rackImage(art, 'side')})`,
                  '--rack-sheen-delay': `${350 + index * 95}ms`,
                } as CSSProperties}>
                  {kind !== 'keychains' && <LoadingImage src={rackImage(art)} className={styles.front}
                    alt="" loading={store ? 'eager' : 'lazy'} decoding="async" draggable={false} pendingIndicator={false} />}
                  <LoadingImage src={rackImage(art, 'side')} className={kind === 'keychains' ? styles.profile : styles.side}
                    alt="" loading="lazy" decoding="async" draggable={false} pendingIndicator={false} />
                </span>
                <span className={store ? 'sr-only' : styles.label}>
                  <span>{name}</span>
                  <small id={`${gestureHint}-${slug}`}>{kind === 'shirt' ? price ? money(price.pricePaise) : 'View shirt' : 'Concept'}</small>
                  {!store && <ArrowUpRight aria-hidden="true" size={15} />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      {featured && (
        <div className={styles.rackSelection}>
          <div aria-live="polite" aria-atomic="true">
            <strong>{featured.name}</strong>
            {featuredPrice && <span>{money(featuredPrice.pricePaise)}</span>}
          </div>
          <button type="button" aria-haspopup="dialog" aria-label={`View details for ${featured.name}`} onClick={() => show(featured.slug)}>
            View details <ArrowUpRight aria-hidden="true" size={16} />
          </button>
        </div>
      )}
      <p id={gestureHint} className={store ? styles.rackHint : 'sr-only'}>
        <span className={styles.mouseHint}>{store ? 'Drag along the rail or hover over a shirt.' : 'Hover to turn a shirt. Click to see details.'}</span>
        <span className={styles.touchHint}>{store
          ? 'Swipe or tap to focus a shirt. Tap the focused shirt for details.'
          : 'Swipe or tap to turn a shirt. Tap again for details.'}</span>
      </p>
      <StoreDialog open={Boolean(active)} close={() => select(undefined)} title={rackTitle}
        className={`${styles.dialog} ${store ? styles.storeDialog : ''}`}>
        {active && (
          <div className={styles.detail} onKeyDown={navigate}>
            <div className={styles.preview}>
              <div className={styles.photo} {...detailSwipe}>
                <LoadingImage key={`${active.art}-${view}`}
                  src={view === 'Back' && backPhoto ? backPhoto : rackImage(active.art, view === 'Side' ? 'side' : 'front')}
                  alt={active.kind === 'shirt' ? `${active.name}, ${view.toLowerCase()} view` : active.name}
                  data-back={view === 'Back'} decoding="async" draggable={false} />
              </div>
              {active.kind === 'shirt' && <div className={styles.views} role="group" aria-label="Shirt view">
                {views.map(angle => (
                  <button key={angle} type="button" aria-pressed={view === angle} onClick={() => setView(angle)}>
                    {angle}
                  </button>
                ))}
              </div>}
            </div>
            <div className={styles.purchase}>
              {active.kind === 'shirt' ? (
                active.product ? <ProductPurchase key={active.product.id} product={active.product} onAdded={() => select(undefined)} /> : (
                  <div>
                    <h2>{active.name}</h2>
                    <p>Sizes and pricing are unavailable right now.</p>
                  </div>
                )
              ) : (
                <div className={styles.concept}>
                  <span>Design concept</span>
                  <h2>{active.name}</h2>
                  <p>{active.description}</p>
                </div>
              )}
              {count > 1 && (
                <div className={styles.navigation} aria-label="Browse the rack">
                  <button type="button" onClick={() => move(-1)}><ChevronLeft size={17} /> Previous item</button>
                  <button type="button" onClick={() => move(1)}>Next item <ChevronRight size={17} /></button>
                </div>
              )}
            </div>
          </div>
        )}
      </StoreDialog>
    </>
  );
}
