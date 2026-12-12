'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import styles from './trail-chapters.module.css';

const river = '/safari/img/pexels-aakarsh-kohli-938178879-35073235.webp';
const shop = '/entry/shop-counter.webp';

export function TrailChapters({ children }: { children: ReactNode }) {
  const trail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = trail.current;
    if (!root) return;
    const chapters = root.querySelectorAll('section');
    const stage = root.firstElementChild as HTMLElement;
    const motion = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 450px)');
    let visible = false;
    let frame = 0;

    function paint() {
      frame = 0;
      if (!root || !motion.matches || !visible) return;
      // Anchor the dissolve to the space between the two readable chapters.
      // The photos change together even when a mobile browser resizes its toolbar.
      const height = stage.offsetHeight;
      if (!height) return;
      const top = chapters[1].getBoundingClientRect().top;
      const blend = Math.min(1, Math.max(0, (height * .83 - top) / (height * .50)));
      const eased = blend * blend * (3 - 2 * blend);
      stage.style.setProperty('--shop-opacity', String(eased));
      stage.style.setProperty('--reveal-edge', (120 - eased * 140) + '%');
      stage.style.setProperty('--river-scale', String(1 + eased * .09));
      stage.style.setProperty('--shop-scale', String(1.06 - eased * .06));
    }
    function schedule() {
      if (visible && motion.matches && !frame) frame = requestAnimationFrame(paint);
    }
    function configure() {
      if (root) root.dataset.motion = String(motion.matches);
      schedule();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }, { rootMargin: '120px 0px' });
    observer.observe(root);
    configure();
    motion.addEventListener('change', configure);
    window.addEventListener('resize', schedule);
    window.addEventListener('scroll', schedule, { passive: true });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener('change', configure);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('scroll', schedule);
    };
  }, []);

  // CSS uses the same files for the sticky scene and the static mobile/reduced-motion layout.
  const photographs = { '--river-image': `url("${river}")`, '--shop-image': `url("${shop}")` } as CSSProperties;
  return (
    <div ref={trail} className={styles.trail} style={photographs}>
      <div className={styles.stage} aria-hidden="true">
        <div className={styles.river} />
        <div className={styles.store} />
      </div>
      <div className={styles.content}>{children}</div>
    </div>
  );
}
