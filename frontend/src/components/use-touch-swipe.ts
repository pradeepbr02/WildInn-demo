'use client';

import { useEffect, useRef, type MouseEvent, type PointerEvent } from 'react';

type Direction = -1 | 1;
type SwipeOptions = {
  enabled?: boolean;
  allowMouse?: boolean;
  allowButtons?: boolean;
  travelFraction?: number;
  onStep: (direction: Direction, pointerType: string) => void;
  onContactChange?: (touching: boolean, offset?: number) => void;
};

type Contact = {
  id: number;
  x: number;
  y: number;
  travel: number;
  axis?: 'horizontal' | 'vertical';
};

export function useTouchSwipe({ enabled = true, allowMouse = false, allowButtons = false, travelFraction = 1, onStep, onContactChange }: SwipeOptions) {
  const contact = useRef<Contact | null>(null);
  const frame = useRef(0);
  const blockClickUntil = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    blockClickUntil.current = 0;
    if (!enabled || !event.isPrimary || event.button !== 0 ||
        (event.pointerType !== 'touch' && !allowMouse) ||
        (!allowButtons && (event.target as Element).closest('button'))) return;

    contact.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      travel: Math.min(300, Math.max(1, event.currentTarget.clientWidth * travelFraction)),
    };
    onContactChange?.(true);
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    const drag = contact.current;
    if (!drag || drag.id !== event.pointerId || drag.axis === 'vertical') return;

    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    const target = event.currentTarget;
    if (!drag.axis) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      drag.axis = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'horizontal' : 'vertical';
      if (drag.axis === 'vertical') return;
      target.setPointerCapture(event.pointerId);
      target.dataset.swiping = '';
    }

    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const progress = Math.min(1, Math.max(-1, dx / drag.travel));
      target.style.setProperty('--finger-offset', String(progress));
    });
  }

  function end(event: PointerEvent<HTMLElement>) {
    const drag = contact.current;
    if (!drag || drag.id !== event.pointerId) return;

    contact.current = null;
    const offset = Number(event.currentTarget.style.getPropertyValue('--finger-offset'));
    onContactChange?.(false, offset);
    cancelAnimationFrame(frame.current);
    event.currentTarget.style.removeProperty('--finger-offset');
    delete event.currentTarget.dataset.swiping;
    if (drag.axis !== 'horizontal') return;

    blockClickUntil.current = Date.now() + 350;
    const dx = event.clientX - drag.x;
    const threshold = Math.min(80, Math.max(30, event.currentTarget.clientWidth * .12));
    if (event.type === 'pointerup' && Math.abs(dx) >= threshold) onStep(dx < 0 ? 1 : -1, event.pointerType);
  }

  function onClickCapture(event: MouseEvent<HTMLElement>) {
    // A finger drag across a linked image must not open its product page on release.
    if (event.detail > 0 && Date.now() < blockClickUntil.current) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  return { onPointerDown, onPointerMove, onPointerUp: end, onPointerCancel: end,
    onLostPointerCapture: (event: PointerEvent<HTMLElement>) => {
      if (event.target === event.currentTarget) end(event);
    }, onClickCapture };
}
