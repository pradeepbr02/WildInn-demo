'use client';

import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, MoveHorizontal } from 'lucide-react';
import { hasShirtPhoto, money, type Product } from '@/lib/types';
import { LoadingImage } from '@/shared/loading-image';
import { ProductPurchase } from './quick-shop';
import { ModelTurn } from './model-turn';
import { ScrollRevealSection } from './scroll-reveal-section';
import { StoreDialog } from './store-dialog';
import { useTouchSwipe } from './use-touch-swipe';
import styles from './forest-edit.module.css';

const featuredLooks = [
  { slug: 'each-one-counts-polo', model: '/lookbook/each-one-counts.webp', turnSheet: '/lookbook/each-one-counts-turn.webp' },
  { slug: 'tiger-trails-tee', model: '/lookbook/tiger-trails.webp', turnSheet: '/lookbook/tiger-trails-turn.webp' },
  { slug: 'glide-full-sleeve', model: '/lookbook/glide.webp', turnSheet: '/lookbook/glide-turn.webp' },
];

type Look = { product: Product; model?: string; turnSheet?: string };

function wrap(index: number, length: number) {
  return (index % length + length) % length;
}

export function ForestEdit({ products }: { products: Product[] }) {
  const shirts = products.filter(hasShirtPhoto);
  const modeled = featuredLooks.flatMap(({ slug, model, turnSheet }) => {
    const product = shirts.find(shirt => shirt.slug === slug);
    return product ? [{ product, model, turnSheet }] : [];
  });
  const looks: Look[] = modeled.length ? modeled : shirts.slice(0, 6).map(product => ({ product }));
  return looks.length > 0 ? <Lookbook key={looks.map(({ product }) => product.slug).join('|')} looks={looks} /> : null;
}

function Lookbook({ looks }: { looks: Look[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const rotation = useRef(0);
  const frame = useRef(0);
  const lastReminder = useRef(0);
  const remindedThisVisit = useRef(false);
  const [turn, setTurn] = useState(0);
  const [focusedLook, setFocusedLook] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [inView, setInView] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [reminder, setReminder] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  const count = looks.length;
  const index = wrap(turn, count);
  const active = looks[index];
  const price = active.product.variants.find(variant => variant.inStock) ?? active.product.variants[0];
  const sizeId = useId();
  const swipe = useTouchSwipe({
    enabled: count > 1 && !focusedLook,
    allowMouse: true,
    allowButtons: true,
    travelFraction: .46,
    onStep: step,
    onContactChange(touching, offset = 0) {
      setDragging(touching);
      if (touching) cancelAnimationFrame(frame.current);
      else place(rotation.current - offset);
    },
  });

  function place(value: number) {
    rotation.current = value;
    stage.current?.style.setProperty('--forest-turn', String(value));
  }

  function checkSceneReady() {
    const images = stage.current?.querySelectorAll('img');
    if (images?.length && Array.from(images).every(image => image.complete)) setSceneReady(true);
  }

  useEffect(() => {
    const target = stage.current;
    if (!target) return;
    checkSceneReady();
    const observer = new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio >= .35), { threshold: .35 });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) remindedThisVisit.current = false;
    if (count < 2 || !inView || !sceneReady || dragging || focusedLook) return;
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    let timer = 0;
    const remind = () => setReminder(current => current + 1);
    function sync() {
      window.clearInterval(timer);
      if (!motion.matches || document.hidden) return;
      if (!remindedThisVisit.current) {
        remindedThisVisit.current = true;
        remind();
      }
      timer = window.setInterval(remind, 5000);
    }
    sync();
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      window.clearInterval(timer);
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [count, inView, sceneReady, dragging, focusedLook]);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const target = stage.current;
    const from = rotation.current;
    const preview = reminder !== lastReminder.current && from === turn && inView && !focusedLook;
    lastReminder.current = reminder;
    if (dragging || !target) return;
    if (!inView || !motion.matches) { place(turn); return; }
    if (from === turn && !preview) return;
    if (preview) target.dataset.nudging = '';

    const start = performance.now();
    const duration = preview ? 1250 : Math.min(660, 260 + 310 * Math.abs(turn - from));
    const move = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const position = preview
        ? turn + .13 * Math.sin(progress * 2 * Math.PI) * Math.sin(progress * Math.PI)
        : from + (turn - from) * (1 - (1 - progress) ** 3);
      place(position);
      if (progress < 1 && motion.matches) frame.current = requestAnimationFrame(move);
      else {
        place(turn);
        delete target.dataset.nudging;
      }
    };
    frame.current = requestAnimationFrame(move);
    return () => {
      cancelAnimationFrame(frame.current);
      delete target.dataset.nudging;
    };
  }, [turn, dragging, inView, focusedLook, reminder]);

  function step(delta: number) {
    setTurn(current => current + delta);
    setAnnouncement(looks[wrap(index + delta, count)].product.name);
  }

  function selectLook(target: number) {
    const delta = wrap(target - index, count);
    if (delta) step(delta > count / 2 ? delta - count : delta);
    else setFocusedLook(true);
  }

  return (
    <>
      <ScrollRevealSection id="forest-edit" className={`ri-section ${styles.section}`}
        aria-labelledby="forest-edit-title" aria-roledescription="carousel"
        aria-describedby={count > 1 ? 'forest-edit-gesture' : undefined}
        onKeyDown={event => {
          if (count < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
          event.preventDefault();
          step(event.key === 'ArrowLeft' ? -1 : 1);
        }}>
        <header className={styles.heading}>
          <h2 id="forest-edit-title">Try The Look</h2>
        </header>
        <div className={styles.stage} ref={stage} data-in-view={inView}
          onLoadCapture={checkSceneReady} onErrorCapture={checkSceneReady}
          style={{ '--look-count': count, '--spot-index': index } as CSSProperties} {...swipe}>
          <div className={styles.backdrop} aria-hidden="true">
            <picture>
              <source media="(max-width: 760px)" srcSet="/lookbook/stream-clearing-mobile.webp" />
              <img src="/lookbook/stream-clearing.webp" alt="" loading="lazy" decoding="async" draggable={false} />
            </picture>
          </div>
          <div className={styles.sun} aria-hidden="true" />
          <div className={styles.canopy} aria-hidden="true" />
          {count > 1 && <div className={styles.orbitTrace} aria-hidden="true" />}
          {looks.map(({ product, model }, position) => (
            <button type="button" className={styles.model} key={product.slug}
              style={{ '--look-index': position } as CSSProperties}
              data-active={position === index} data-product-photo={!model || undefined}
              aria-label={position === index ? `Shop the look: ${product.name}` : `Bring ${product.name} forward`}
              onClick={() => selectLook(position)}>
              <LoadingImage src={model ?? product.images[0]} alt="" loading="lazy" decoding="async" draggable={false} pendingIndicator={position === index} />
            </button>
          ))}
          {count > 1 && (
            <div id="forest-edit-gesture" className={styles.gesture}>
              <MoveHorizontal size={17} aria-hidden="true" />
              <span className={styles.dragText}>Drag to explore</span>
              <span className={styles.swipeText}>Swipe to explore</span>
            </div>
          )}
        </div>
        <div className={styles.navigation}>
          {count > 1 && <button type="button" className="ri-round" aria-label="Previous look" onClick={() => step(-1)}><ChevronLeft size={20} /></button>}
          <div className={styles.selection}>
            <p className={styles.lookName}>{active.product.name}</p>
            <p className={styles.lookPrice}>{price ? money(price.pricePaise) : 'Unavailable'}</p>
            <button type="button" className={styles.shopLook} onClick={() => selectLook(index)}>
              Shop this look <ArrowUpRight size={17} aria-hidden="true" />
            </button>
            {count > 1 && <div className={styles.indicators} role="group" aria-label="Choose a look">
              {looks.map(({ product }, position) => (
                <button type="button" key={product.slug} aria-label={product.name} aria-current={position === index || undefined}
                  onClick={() => { if (position !== index) selectLook(position); }} />
              ))}
            </div>}
          </div>
          {count > 1 && <button type="button" className="ri-round" aria-label="Next look" onClick={() => step(1)}><ChevronRight size={20} /></button>}
        </div>
        <span className="sr-only" role="status">{announcement}</span>
      </ScrollRevealSection>
      <StoreDialog open={focusedLook} close={() => setFocusedLook(false)} title="In this look" className={styles.lookDialog}>
        {focusedLook && <div className={styles.focus}>
          <div key={active.product.slug} className={styles.preview} data-product-photo={!active.model || undefined}>
            {active.model && active.turnSheet
              ? <ModelTurn front={active.model} sprite={active.turnSheet} name={active.product.name} />
              : <LoadingImage src={active.product.images[0]} alt={active.product.name} />}
            <button type="button" className={styles.chooseSize}
              onClick={() => document.getElementById(sizeId)?.focus()}>
              Choose a size
            </button>
          </div>
          <div className={styles.details}>
            {active.model && <p className={styles.disclosure}>AI styling preview. See the product photos for print and color.</p>}
            <ProductPurchase key={active.product.slug} product={active.product} sizeId={sizeId}
              onAdded={() => setFocusedLook(false)} />
            {count > 1 && <div className={styles.lookLinks}>
              <button type="button" onClick={() => step(-1)}><ChevronLeft size={16} /> Previous look</button>
              <button type="button" onClick={() => step(1)}>Next look <ChevronRight size={16} /></button>
            </div>}
          </div>
        </div>}
      </StoreDialog>
    </>
  );
}
