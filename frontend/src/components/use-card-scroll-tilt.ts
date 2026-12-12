'use client';

import { useEffect, type RefObject } from 'react';

const entryProperty = '--card-entry';
let tracker: ReturnType<typeof createTracker> | undefined;

function clearTilt(card: HTMLElement) {
  card.style.removeProperty(entryProperty);
  card.removeAttribute('data-card-entering');
}

function createTracker() {
  const cards = new Set<HTMLElement>();
  const nearby = new Set<HTMLElement>();
  const motion = window.matchMedia('(hover: none) and (prefers-reduced-motion: no-preference)');
  const viewport = window.visualViewport;
  let frame = 0;

  function update() {
    frame = 0;
    const height = viewport?.height ?? window.innerHeight;
    const bottom = height + (viewport?.offsetTop ?? 0);
    // Measure the wrapper so the moving card face cannot change its own progress.
    const poses = Array.from(nearby, (card) => {
      const bounds = card.getBoundingClientRect();
      const distance = Math.max(1, Math.min(bounds.height * .8, height * .34));
      const remaining = Math.min(1, Math.max(0, 1 - (bottom - bounds.top) / distance));
      return { card, pose: (remaining ** 1.35).toFixed(3) };
    });

    for (const { card, pose } of poses) {
      if (pose === '0.000') {
        if (card.hasAttribute('data-card-entering')) clearTilt(card);
      } else if (card.style.getPropertyValue(entryProperty) !== pose) {
        card.style.setProperty(entryProperty, pose);
        card.setAttribute('data-card-entering', '');
      }
    }
  }

  function schedule() {
    if (motion.matches && nearby.size && !frame) frame = requestAnimationFrame(update);
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const card = entry.target as HTMLElement;
      if (!cards.has(card)) continue;
      if (entry.isIntersecting) nearby.add(card);
      else {
        nearby.delete(card);
        clearTilt(card);
      }
    }
    schedule();
  }, { rootMargin: '140px 0px' });

  function syncMotion() {
    if (motion.matches) {
      for (const card of cards) observer.observe(card);
    } else {
      observer.disconnect();
      cancelAnimationFrame(frame);
      frame = 0;
      nearby.clear();
      for (const card of cards) clearTilt(card);
    }
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  viewport?.addEventListener('resize', schedule);
  motion.addEventListener('change', syncMotion);

  return function track(card: HTMLElement) {
    cards.add(card);
    if (motion.matches) observer.observe(card);
    return () => {
      observer.unobserve(card);
      cards.delete(card);
      nearby.delete(card);
      clearTilt(card);
      if (cards.size) return;

      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      viewport?.removeEventListener('resize', schedule);
      motion.removeEventListener('change', syncMotion);
      tracker = undefined;
    };
  };
}

export function useCardScrollTilt(ref: RefObject<HTMLElement | null>, enabled = true) {
  useEffect(() => {
    const card = ref.current;
    if (!enabled || !card || !('IntersectionObserver' in window)) return;
    tracker ??= createTracker();
    return tracker(card);
  }, [ref, enabled]);
}
