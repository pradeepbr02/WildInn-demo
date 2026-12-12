'use client';

import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { LoadingRing } from './loading-ring';

// The image's existing container anchors the indicator and preserves image selectors.
export function LoadingImage({
  src,
  srcSet,
  loading,
  pendingIndicator = true,
  onLoad,
  onError,
  ...props
}: Omit<ComponentProps<'img'>, 'ref'> & { pendingIndicator?: boolean }) {
  const image = useRef<HTMLImageElement>(null);
  const [pending, setPending] = useState(loading !== 'lazy');

  useEffect(() => {
    const current = image.current;
    if (!current || !pendingIndicator) return;
    if (current.complete || loading !== 'lazy') {
      setPending(!current.complete);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      setPending(entry.isIntersecting && !current.complete);
    });
    observer.observe(current.parentElement ?? current);
    return () => observer.disconnect();
  }, [src, srcSet, loading, pendingIndicator]);

  return (
    <>
      <img
        {...props}
        ref={image}
        src={src}
        srcSet={srcSet}
        loading={loading}
        onLoad={(event) => {
          setPending(false);
          onLoad?.(event);
        }}
        onError={(event) => {
          setPending(false);
          onError?.(event);
        }}
      />
      {pendingIndicator && pending && (
        <i className="wild-image-progress">
          <LoadingRing label="Loading image" />
        </i>
      )}
    </>
  );
}
