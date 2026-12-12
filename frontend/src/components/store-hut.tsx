'use client';

import Link from 'next/link';
import { useEffect, useRef, type PointerEvent } from 'react';
import styles from './shop-entrance.module.css';

export function StoreHut() {
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function tilt(link: HTMLAnchorElement, x: number, y: number) {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      link.style.setProperty('--hut-x', String(x));
      link.style.setProperty('--hut-y', String(y));
    });
  }

  function follow(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType !== 'mouse') return;
    const link = event.currentTarget;
    const bounds = link.getBoundingClientRect();
    tilt(link, (event.clientX - bounds.left) / bounds.width - .5, (event.clientY - bounds.top) / bounds.height - .5);
  }

  return (
    <Link href="/shop" className={styles.hutStage} data-store-hut
      aria-label="Enter Wildinn Store" onPointerMove={follow}
      onPointerLeave={event => tilt(event.currentTarget, 0, 0)}>
      <img src="/souvenirs/wildinn-store-hut.webp"
        alt="Black timber Wildinn Store with a hanging wooden sign and shirts visible inside."
        width={1080} height={738} decoding="async" draggable={false} />
    </Link>
  );
}
