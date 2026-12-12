'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { LoadingImage } from '@/shared/loading-image';
import styles from './model-turn.module.css';

const angles = [
  { pose: 0, label: 'Front' },
  { pose: 3, label: 'Side' },
  { pose: 6, label: 'Back' },
];
const lastPose = angles[angles.length - 1].pose;

type Drag = { pointer: number; x: number; y: number; pose: number; pixelsPerPose: number; horizontal?: boolean };

export function ModelTurn({ front, sprite, name }: { front: string; sprite: string; name: string }) {
  const [ready, setReady] = useState(false);
  const [pose, setPose] = useState(0);
  const drag = useRef<Drag | null>(null);

  useEffect(() => {
    const image = new Image();
    image.onload = () => setReady(true);
    image.src = sprite;
    return () => { image.onload = null; };
  }, [sprite]);

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!ready || !event.isPrimary || event.button !== 0) return;
    drag.current = {
      pointer: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      pose,
      pixelsPerPose: Math.min(36, Math.max(20, event.currentTarget.clientWidth / 10)),
    };
  }

  function updateDrag(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.pointer !== event.pointerId || current.horizontal === false) return;
    const dx = event.clientX - current.x;
    const dy = event.clientY - current.y;
    if (current.horizontal === undefined) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 7) return;
      current.horizontal = Math.abs(dx) > Math.abs(dy) * 1.2;
      if (!current.horizontal) return;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    setPose(Math.min(lastPose, Math.max(0, current.pose + Math.round(-dx / current.pixelsPerPose))));
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointer === event.pointerId) drag.current = null;
  }

  const view = pose < 2 ? 'front' : pose < 5 ? 'side' : 'back';
  const cell = pose - 1;

  return (
    <div className={styles.turn}>
      <div className={styles.surface} data-rotatable={ready}
        onPointerDown={startDrag} onPointerMove={updateDrag}
        onPointerUp={event => {
          if (drag.current?.horizontal) updateDrag(event);
          endDrag(event);
        }} onPointerCancel={endDrag} onPointerLeave={event => {
          if (!drag.current?.horizontal) endDrag(event);
        }} onLostPointerCapture={event => {
          if (event.target === event.currentTarget) endDrag(event);
        }}>
        <div className={styles.figure} data-model-angle={view} data-model-pose={pose}>
          {pose === 0 ? <LoadingImage src={front} alt={`${name}, front styling preview`} draggable={false} /> : (
            <div className={styles.pose} role="img" aria-label={`${name}, ${view} styling preview`}
              style={{ backgroundImage: `url(${sprite})`, backgroundPosition: `${(cell % 3) * 50}% ${Math.floor(cell / 3) * 100}%` }} />
          )}
        </div>
      </div>
      {ready && <>
        <p className={styles.hint}>
          <MoveHorizontal size={16} aria-hidden="true" />
          <span className={styles.dragText}>Drag to rotate</span>
          <span className={styles.swipeText}>Swipe to rotate</span>
        </p>
        <div className={styles.controls} role="group" aria-label="Model views">
          {angles.map(angle => (
            <button key={angle.label} type="button" aria-pressed={view === angle.label.toLowerCase()}
              onClick={() => setPose(angle.pose)}>
              {angle.label}
            </button>
          ))}
        </div>
      </>}
    </div>
  );
}
