'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

export function StoreDialog({
  open,
  close,
  title,
  children,
  className,
  side = 'right',
}: {
  open: boolean;
  close: () => void;
  title: string;
  children: ReactNode;
  className?: string;
  side?: 'left' | 'right' | 'top';
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) dialog?.showModal();
    if (!open && dialog?.open) dialog.close();
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={`ri-dialog ri-dialog-${side}${className ? ` ${className}` : ''}`}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClose={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const r = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            close();
        }
      }}
    >
      <div className="ri-dialog-head">
        <h2>{title}</h2>
        <button className="ri-icon" aria-label={`Close ${title.toLowerCase()}`} onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
