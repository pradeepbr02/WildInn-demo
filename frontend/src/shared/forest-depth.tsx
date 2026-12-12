'use client';

import { useEffect, useRef } from 'react';

function drawFrond(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, length: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(length, length);
  ctx.lineWidth = .003;
  ctx.strokeStyle = '#8b9360';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(.5, -.18, 1, .08);
  ctx.stroke();

  for (let i = 1; i < 23; i++) {
    const t = i / 23;
    const stem = -.36 * t + .44 * t * t;
    for (const side of [-1, 1]) {
      const variation = Math.sin(i * 2.73 + angle * 3.1 + side);
      const spread = (.14 + .022 * variation) * Math.sin(Math.PI * t) ** .7;
      ctx.save();
      ctx.translate(t + side * .006, stem);
      ctx.rotate(side * (1.08 + variation * .14 - t * .38));
      ctx.scale(spread, spread);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(.54, -.065, 1, .07);
      ctx.strokeStyle = variation > 0 ? '#5c6947' : '#425c43';
      ctx.lineWidth = .022;
      ctx.stroke();
      // A second order of leaflets lets small gaps of the photograph show through each spray.
      for (let j = 1; j <= 8; j++) {
        const along = j / 10;
        const curl = -.13 * along + .20 * along * along;
        const leaflet = Math.sin(Math.PI * along) * (.10 + variation * .025);
        for (const edge of [-1, 1]) {
          const tip = curl + leaflet * edge;
          ctx.fillStyle = edge === side ? '#344d37' : '#586646';
          ctx.beginPath();
          ctx.moveTo(along, curl);
          ctx.quadraticCurveTo(along + .045, tip, along + .19, tip + .01);
          ctx.quadraticCurveTo(along + .095, curl + leaflet * edge * .39, along, curl);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }
  ctx.restore();
}

// Each corner is a small fixed-resolution texture. Browser compositing handles the motion.
function paintCanopy(canvas: HTMLCanvasElement, left: boolean) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (left) {
    drawFrond(ctx, -15, 15, .97, 285);
    drawFrond(ctx, -20, 10, .52, 365);
  } else {
    drawFrond(ctx, 372, -32, 2.0, 239);
    drawFrond(ctx, 412, -30, 2.70, 335);
    drawFrond(ctx, 412, 22, 2.22, 173);
  }
}

// A mirrored pair of textured planes shares a hinge along the butterfly's thorax.
function paintWing(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, 80, 80);
  const outline = new Path2D('M3 34 Q24 10 73 3 Q79 5 66 24 Q54 42 35 45 Q49 48 37 61 Q29 76 15 68 Q4 60 3 42 Z');
  ctx.save();
  ctx.clip(outline);
  ctx.fillStyle = '#242721';
  ctx.fillRect(0, 0, 80, 80);
  const color = ctx.createLinearGradient(2, 52, 58, 15);
  color.addColorStop(0, '#77451c');
  color.addColorStop(.38, '#ce7930');
  color.addColorStop(.76, '#ecc376');
  color.addColorStop(1, '#c1803d');
  ctx.fillStyle = color;
  ctx.fill(new Path2D('M3 36 Q23 16 63 9 Q48 38 24 42 Q37 50 28 64 Q14 67 5 50 Z'));
  ctx.strokeStyle = '#423321';
  ctx.lineWidth = 1.8;
  for (const [x, y] of [[58, 11], [51, 26], [38, 37], [30, 50], [23, 63], [13, 64]]) {
    ctx.beginPath();
    ctx.moveTo(4, 38);
    ctx.quadraticCurveTo((x + 4) / 2, 35, x, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#eee3bc';
  for (const [x, y, r] of [[66, 10, 2.7], [64, 18, 2], [58, 25, 1.9], [52, 31, 1.7], [34, 55, 1.7], [30, 62, 1.7], [25, 67, 1.4]]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function ForestDepth() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const scene = ref.current;
    const hero = scene?.parentElement;
    if (!scene || !hero) return;
    scene.querySelectorAll<HTMLCanvasElement>('.forest-frond').forEach(canvas =>
      paintCanopy(canvas, canvas.classList.contains('forest-frond-left'))
    );
    scene.querySelectorAll<HTMLCanvasElement>('.forest-wing').forEach(paintWing);

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let frame = 0;
    let pointer: { x: number; y: number } | undefined;
    const draw = () => {
      frame = 0;
      const rect = hero.getBoundingClientRect();
      const travel = Math.max(0, Math.min(1, -rect.top / Math.max(rect.height, 1)));
      const x = pointer ? (pointer.x - rect.left) / rect.width - .5 : 0;
      const y = pointer ? (pointer.y - rect.top) / rect.height - .5 : 0;
      scene.style.setProperty('--forest-yaw', (x * 5).toFixed(2) + 'deg');
      scene.style.setProperty('--forest-pitch', (-y * 4).toFixed(2) + 'deg');
      scene.style.setProperty('--forest-travel', (travel * 36).toFixed(1) + 'px');
    };
    const schedule = () => {
      if (visible && !document.hidden && !motion.matches && !frame) frame = requestAnimationFrame(draw);
    };
    const visibility = () => {
      scene.dataset.awake = String(visible && !document.hidden && !motion.matches);
      schedule();
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || motion.matches) return;
      pointer = { x: event.clientX, y: event.clientY };
      schedule();
    };
    const leave = () => { pointer = undefined; schedule(); };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      visibility();
    });
    observer.observe(hero);
    hero.addEventListener('pointermove', move);
    hero.addEventListener('pointerleave', leave);
    window.addEventListener('scroll', schedule, { passive: true });
    motion.addEventListener('change', visibility);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', leave);
      window.removeEventListener('scroll', schedule);
      motion.removeEventListener('change', visibility);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);

  return (
    <div ref={ref} className="forest-depth" aria-hidden="true">
      <div className="forest-camera">
        <div className="forest-beams" />
        <div className="forest-mist" />
        <canvas width={400} height={320} className="forest-frond forest-frond-left" />
        <div className="forest-pollen"><i /><i /><i /><i /><i /><i /></div>
        <div className="forest-flight">
          <div className="forest-butterfly">
            <canvas width={80} height={80} className="forest-wing forest-wing-left" />
            <canvas width={80} height={80} className="forest-wing forest-wing-right" />
          </div>
        </div>
        <canvas width={400} height={320} className="forest-frond forest-frond-right" />
      </div>
    </div>
  );
}
