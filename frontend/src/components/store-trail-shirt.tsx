'use client';

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Button } from '@astryxdesign/core/Button';
import { Theme } from '@astryxdesign/core/theme';
import { neutralTheme } from '@astryxdesign/theme-neutral/built';
import { Droplets, Leaf, MoveHorizontal, Sun, Wind } from 'lucide-react';
import type { ShirtAnchors } from './trail-shirt-scene';
import styles from './store-trail-shirt.module.css';

const TrailShirtScene = dynamic(() => import('./trail-shirt-scene').then(module => module.TrailShirtScene), { ssr: false });

const features = [
  { icon: Leaf, title: 'Biodegradable polyester', detail: 'The polyester is designed to break down over time.' },
  { icon: Sun, title: 'UV protection', detail: 'Helps shield covered skin from the sun.' },
  { icon: Droplets, title: 'Sweat absorption', detail: 'Draws in sweat as you move.' },
  { icon: Wind, title: 'Quick drying', detail: 'Dries quickly after sweat or a light shower.' },
];

const frontPhoto = '/store-hero/tiger-trails-tee.webp';
const sidePhoto = '/field-rack/tiger-trails-wild-inn-side.webp';
const defaultAnchors: ShirtAnchors = [{ x: 38, y: 37 }, { x: 69, y: 26 }, { x: 39, y: 61 }, { x: 64, y: 75 }];
const step = Math.PI / 4;
const turn = Math.PI * 2;

type Position = { x: number; y: number };
type Layout = { width: number; height: number; shirt: DOMRect; starts: Position[]; mobile: boolean };
type Drag = { id: number; x: number; y: number; angle: number; width: number; turning: boolean };

function leaderPath(layout: Layout, anchor: Position, index: number) {
  const start = layout.starts[index];
  const { shirt } = layout;
  const x = shirt.x + anchor.x / 100 * shirt.width;
  const y = shirt.y + anchor.y / 100 * shirt.height;
  if (!layout.mobile) return { x, y, path: `M${start.x} ${start.y} H${(start.x + x) / 2} L${x} ${y}` };

  // Each callout owns a quadrant so its line has its own lane at every viewing angle.
  const left = index % 2 === 0;
  const upper = index < 2;
  const middleX = shirt.x + shirt.width / 2;
  const middleY = shirt.y + shirt.height / 2;
  const endX = left ? Math.min(x, middleX - 8) : Math.max(x, middleX + 8);
  const endY = upper ? Math.min(y, middleY - 8) : Math.max(y, middleY + 8);
  return { x: endX, y: endY, path: `M${start.x} ${start.y} V${(start.y + endY) / 2} L${endX} ${endY}` };
}

export function StoreTrailShirt({ productHref }: { productHref: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const viewer = useRef<HTMLDivElement>(null);
  const callouts = useRef<(HTMLElement | null)[]>([]);
  const drag = useRef<Drag | null>(null);
  const animationFrame = useRef<number | null>(null);
  const nextAngle = useRef(0);
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  const [angle, setAngle] = useState(0);
  const [anchors, setAnchors] = useState<ShirtAnchors>(defaultAnchors);
  const [layout, setLayout] = useState<Layout>();
  const [dragging, setDragging] = useState(false);
  const showScene = useCallback(() => setReady(true), []);
  const showPhoto = useCallback(() => {
    setReady(false);
    setAnchors(defaultAnchors);
  }, []);

  useEffect(() => {
    const element = viewer.current;
    if (!element) return;
    if (!('IntersectionObserver' in window)) {
      setMounted(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setMounted(true);
      observer.disconnect();
    }, { rootMargin: '320px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const root = stage.current;
    const garment = viewer.current;
    if (!root || !garment) return;
    const mobile = window.matchMedia('(max-width: 760px)');
    function measure() {
      if (!root || !garment) return;
      const bounds = root.getBoundingClientRect();
      const shirt = garment.getBoundingClientRect();
      const starts = callouts.current.flatMap((element, index) => {
        if (!element) return [];
        const card = element.getBoundingClientRect();
        const x = mobile.matches ? card.left + card.width / 2 : index % 2 === 0 ? card.right : card.left;
        const y = mobile.matches ? index < 2 ? card.bottom : card.top : card.top + card.height / 2;
        return [{ x: x - bounds.left, y: y - bounds.top }];
      });
      setLayout({ width: bounds.width, height: bounds.height, shirt: new DOMRect(shirt.left - bounds.left, shirt.top - bounds.top, shirt.width, shirt.height), starts, mobile: mobile.matches });
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    observer.observe(garment);
    callouts.current.forEach(element => { if (element) observer.observe(element); });
    mobile.addEventListener('change', measure);
    return () => {
      observer.disconnect();
      mobile.removeEventListener('change', measure);
    };
  }, []);

  useEffect(() => () => {
    if (animationFrame.current !== null) cancelAnimationFrame(animationFrame.current);
  }, []);

  function turnTo(value: number) {
    nextAngle.current = value % turn;
    if (animationFrame.current !== null) return;
    animationFrame.current = requestAnimationFrame(() => {
      animationFrame.current = null;
      setAngle(nextAngle.current);
    });
  }

  function begin(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, angle: nextAngle.current, width: event.currentTarget.clientWidth, turning: false };
    if (event.pointerType === 'mouse') event.currentTarget.setPointerCapture(event.pointerId);
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture || event.pointerId !== gesture.id) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (!gesture.turning) {
      if (event.pointerType !== 'mouse' && Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) {
        drag.current = null;
        return;
      }
      if (Math.abs(dx) < 5) return;
      gesture.turning = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
    }
    turnTo(gesture.angle + dx * turn / Math.max(gesture.width, 180));
  }

  function end(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
  }

  function keyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      turnTo(nextAngle.current + (event.key === 'ArrowRight' ? step : -step));
    } else if (event.key === 'Home') {
      event.preventDefault();
      turnTo(0);
    }
  }

  const photo = Math.cos(angle) >= .75 ? frontPhoto : sidePhoto;

  return (
    <section className={styles.section} aria-labelledby="fabric-title">
      <header className={styles.intro}>
        <h2 id="fabric-title">Made for the trail.</h2>
        <p>Tiger Trails Tee</p>
      </header>
      <div className={styles.stage} ref={stage}>
        <div ref={viewer} className={styles.viewer} data-ready={ready} data-dragging={dragging}
          tabIndex={0} role="group" aria-label="Rotate the Tiger Trails Tee" aria-describedby="trail-shirt-instructions"
          onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end} onKeyDown={keyboard}>
          {!ready && <img src={photo} alt="Tiger Trails Tee product photo" loading="lazy" draggable={false} />}
          {mounted && <div className={styles.scene}>
            <TrailShirtScene angle={angle} onAnchors={setAnchors} onReady={showScene} onUnavailable={showPhoto} />
          </div>}
        </div>
        {features.map(({ title, detail, icon: Icon }, index) => (
          <article key={title} className={styles.callout} data-point={index + 1} ref={element => { callouts.current[index] = element; }}>
            <Icon size={19} strokeWidth={1.65} aria-hidden="true" />
            <h3>{title}</h3>
            <p>{detail}</p>
          </article>
        ))}
        {layout && layout.starts.length === features.length && <svg className={styles.leaders} aria-hidden="true" viewBox={`0 0 ${layout.width} ${layout.height}`}>
          {anchors.map((anchor, index) => {
            const { x, y, path } = leaderPath(layout, anchor, index);
            return <g key={features[index].title}><path d={path} /><circle cx={x} cy={y} r="3" /></g>;
          })}
        </svg>}
      </div>
      <div className={styles.actions}>
        <p id="trail-shirt-instructions">
          <MoveHorizontal size={17} aria-hidden="true" />
          <span className={styles.dragHint}>{ready ? 'Drag to rotate' : 'Drag to change view'}</span>
          <span className={styles.swipeHint}>{ready ? 'Swipe to rotate' : 'Swipe to change view'}</span>
          <span className="sr-only">. Use the left and right arrow keys or Home to reset.</span>
        </p>
        <Theme theme={neutralTheme}>
          <Button as={Link} href={productHref} label="Shop the Tiger Trails Tee" variant="primary" className={styles.shopButton} />
        </Theme>
      </div>
    </section>
  );
}
