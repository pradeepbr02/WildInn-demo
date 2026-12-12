'use client';

import { useEffect, useId, useRef, type RefObject } from 'react';
import styles from './store-hero-atmosphere.module.css';

const peaks = [
  { x: 802, y: 263, rings: 18, spacing: 13, squash: .82 },
  { x: 945, y: 453, rings: 13, spacing: 14, squash: .78 },
  { x: 590, y: 525, rings: 12, spacing: 17, squash: .85 },
  { x: -48, y: 178, rings: 7, spacing: 22, squash: .73 },
];

const contours = peaks.flatMap(({ x, y, rings, spacing, squash }, peak) =>
  Array.from({ length: rings }, (_, ring) => {
    const radius = 22 + ring * spacing;
    const phase = peak * 1.7 + ring * .018;
    const path = Array.from({ length: 72 }, (_, point) => {
      const angle = point * Math.PI / 36;
      const wobble = 1 + .1 * Math.sin(angle * 3 + phase) + .06 * Math.sin(angle * 5 - phase);
      const px = x + Math.cos(angle) * radius * wobble;
      const py = y + Math.sin(angle) * radius * wobble * squash;
      return `${point ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`;
    }).join('') + 'Z';
    return { path, index: ring % 5 === 4 };
  }),
);

const leaves = Array.from({ length: 11 }, (_, index) => {
  const t = index / 11;
  const x = 6 + 43 * t * t;
  const y = -22 - 117 * t;
  const length = 45 * (1 - t) + 8;
  return `M${x} ${y}q${-length * .38} ${-length * .51} ${-length} ${-length * .61}q${length * .15} ${length * .63} ${length} ${length * .61}
    q${length * .65} ${-length * .26} ${length} ${-length * .12}q${-length * .4} ${length * .27} ${-length} ${length * .12}Z`;
});

function ContourPaths() {
  return contours.map(({ path, index }) => (
    <path key={path} d={path} fill="none" stroke="currentColor" strokeWidth="1"
      vectorEffect="non-scaling-stroke" opacity={index ? 1 : .72} />
  ));
}

function StoreFerns({ className }: { className: string }) {
  const fernId = useId();
  return (
    <svg className={className} viewBox="0 0 1000 650" preserveAspectRatio="xMidYMax slice">
      <defs>
        <g id={fernId}>
          <path d="M0 0Q4-80 52-150" fill="none" stroke="currentColor" strokeWidth="3" />
          {leaves.map(path => <path key={path} d={path} fill="currentColor" />)}
        </g>
      </defs>
      <use href={`#${fernId}`} transform="translate(16 659) rotate(7)" />
      <use href={`#${fernId}`} transform="translate(981 673) scale(-1.2 1.2) rotate(22)" />
    </svg>
  );
}

export function StoreBackdrop() {
  return (
    <div className={styles.storeBackdrop} data-store-backdrop aria-hidden="true">
      <svg className={styles.map} viewBox="0 0 1000 650" preserveAspectRatio="none">
        <ContourPaths />
      </svg>
      <div className={styles.ambientMist} />
      <StoreFerns className={styles.backdropFerns} />
    </div>
  );
}

export function StoreHeroAtmosphere({
  heroRef,
  activeGarment,
}: {
  heroRef: RefObject<HTMLElement | null>;
  activeGarment: HTMLElement | null;
}) {
  const contourId = useId();
  const atmosphere = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const layer = atmosphere.current;
    if (!hero || !layer) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const reset = () => {
      cancelAnimationFrame(frame);
      layer.style.removeProperty('--cursor-x');
      layer.style.removeProperty('--cursor-y');
    };
    const follow = (event: PointerEvent) => {
      if (motion.matches || event.pointerType !== 'mouse') return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = hero.getBoundingClientRect();
        layer.style.setProperty('--cursor-x', String((event.clientX - rect.left) / rect.width * 2 - 1));
        layer.style.setProperty('--cursor-y', String((event.clientY - rect.top) / rect.height * 2 - 1));
      });
    };
    const visibility = new IntersectionObserver(([entry]) => {
      layer.toggleAttribute('data-in-view', entry.isIntersecting);
    });
    visibility.observe(hero);
    hero.addEventListener('pointermove', follow, { passive: true });
    hero.addEventListener('pointerleave', reset);
    motion.addEventListener('change', reset);
    return () => {
      reset();
      visibility.disconnect();
      hero.removeEventListener('pointermove', follow);
      hero.removeEventListener('pointerleave', reset);
      motion.removeEventListener('change', reset);
    };
  }, [heroRef]);

  useEffect(() => {
    const layer = atmosphere.current;
    if (!activeGarment || !layer) return;
    const placeBeam = () => {
      const bounds = layer.getBoundingClientRect();
      const garment = activeGarment.getBoundingClientRect();
      layer.style.setProperty('--store-beam-x', `${garment.left - bounds.left + garment.width / 2}px`);
      layer.style.setProperty('--store-beam-y', `${garment.top - bounds.top + garment.height * .52}px`);
    };
    placeBeam();
    const observer = new ResizeObserver(placeBeam);
    observer.observe(layer);
    if (activeGarment.parentElement) observer.observe(activeGarment.parentElement);
    return () => observer.disconnect();
  }, [activeGarment]);

  return (
    <div ref={atmosphere} className={styles.atmosphere} data-store-atmosphere
      data-torch={activeGarment ? 'on' : undefined} aria-hidden="true">
      <svg className={styles.map} viewBox="0 0 1000 650" preserveAspectRatio="none">
        <defs>
          <g id={contourId}><ContourPaths /></g>
        </defs>
        <use href={`#${contourId}`} />
      </svg>
      <div className={styles.far}><div className={styles.mist} /></div>
      <div className={styles.near}><div className={styles.mist} /></div>
      <div className={styles.vignette} />
      <div className={styles.torch} />
      <svg className={`${styles.map} ${styles.litMap}`} viewBox="0 0 1000 650" preserveAspectRatio="none">
        <use href={`#${contourId}`} />
      </svg>
      <StoreFerns className={styles.ferns} />
    </div>
  );
}
