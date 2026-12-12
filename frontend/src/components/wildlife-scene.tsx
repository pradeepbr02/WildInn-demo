'use client';

import { useEffect, useRef, useState } from 'react';
import { LoadingRing } from '@/shared/loading-ring';
import { RiverDepth } from './river-depth';
import { RiverFlight } from './river-flight';
import styles from './wildlife-scene.module.css';

export function WildlifeScene({ panel = false, className = '' }: { panel?: boolean; className?: string }) {
  const scene = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // A cached picture can finish before hydration attaches the load listener.
    if (photo.current?.complete) setLoading(false);
    const stage = scene.current;
    const hero = stage?.parentElement;
    if (!stage || !hero) return;

    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    let inView = false;
    let frame = 0;
    let pointer: { x: number; y: number } | undefined;

    const draw = () => {
      frame = 0;
      const bounds = stage.getBoundingClientRect();
      const start = Math.min(bounds.top + window.scrollY, window.innerHeight * .24);
      const travel = Math.max(0, Math.min(1, (start - bounds.top) / Math.max(1, bounds.height)));
      const lookX = pointer ? 2 * (pointer.x - bounds.left) / Math.max(1, bounds.width) - 1 : 0;
      const lookY = pointer ? 2 * (pointer.y - bounds.top) / Math.max(1, bounds.height) - 1 : 0;
      stage.style.setProperty('--travel', travel.toFixed(4));
      stage.style.setProperty('--look-x', Math.min(1, Math.max(-1, lookX)).toFixed(3));
      stage.style.setProperty('--look-y', Math.min(1, Math.max(-1, lookY)).toFixed(3));
    };

    const schedule = () => {
      if (inView && motion.matches && !document.hidden && !frame) frame = requestAnimationFrame(draw);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      stage.dataset.awake = String(inView && motion.matches && !document.hidden);
      if (document.hidden || !inView || !motion.matches) pointer = undefined;
      schedule();
    };
    const follow = (event: PointerEvent) => {
      if (event.isPrimary && motion.matches) {
        pointer = { x: event.clientX, y: event.clientY };
        schedule();
      }
    };
    const center = () => { pointer = undefined; schedule(); };
    const release = (event: PointerEvent) => { if (event.pointerType === 'touch') center(); };

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(stage);
    const resize = new ResizeObserver(schedule);
    resize.observe(stage);
    window.addEventListener('scroll', schedule, { passive: true });
    hero.addEventListener('pointermove', follow, { passive: true });
    hero.addEventListener('pointerup', release);
    hero.addEventListener('pointercancel', center);
    hero.addEventListener('pointerleave', center);
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      window.removeEventListener('scroll', schedule);
      hero.removeEventListener('pointermove', follow);
      hero.removeEventListener('pointerup', release);
      hero.removeEventListener('pointercancel', center);
      hero.removeEventListener('pointerleave', center);
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  return (
    <div className={`${styles.scene} ${panel ? styles.panel : ''} ${className}`} ref={scene} data-ready={!loading}
      role="img" aria-label="A Bengal tiger wades through a sunlit river under an overhanging sal branch.">
      <div className={styles.approach}>
        <div className={styles.bank}>
          <picture className={styles.crop}>
            {!panel && <source media="(max-width: 700px)" srcSet="/forest/tiger-at-first-light-mobile.webp" />}
            <img ref={photo} src={panel ? '/forest/tiger-at-first-light-mobile.webp' : '/forest/tiger-at-first-light.webp'} alt="" fetchPriority="high"
              onLoad={() => setLoading(false)} onError={() => setLoading(false)} />
          </picture>
          <RiverDepth scene={scene} photo={photo} className={styles.waterCanvas} />
        </div>
      </div>
      <div className={styles.mist} />
      <RiverFlight />
      <div className={styles.near}>
        <img className={styles.trunk} src="/forest/near-sal-tree.webp" alt="" decoding="async" fetchPriority="low" />
      </div>
      <div className={styles.canopy}>
        <img className={styles.bough} src="/forest/sal-canopy.webp" alt="" decoding="async" fetchPriority="low" />
      </div>
      {loading && <i className="wild-image-progress"><LoadingRing label="Loading image" /></i>}
    </div>
  );
}
