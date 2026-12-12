'use client';

import { useEffect, useRef, useState } from 'react';
import { ScrollRevealSection } from './scroll-reveal-section';
import styles from './conservation-reveal.module.css';

const wheelPath = '/product-review-wheel.html';

export function ProductReviewWheel() {
  const frame = useRef<HTMLIFrameElement>(null);
  const visible = useRef(false);
  const [wheel, setWheel] = useState<string>();
  const [failed, setFailed] = useState(false);

  function sendVisibility() {
    frame.current?.contentWindow?.postMessage({ type: 'wildinn-wheel-visibility', visible: visible.current }, '*');
    frame.current?.contentWindow?.postMessage({
      type: 'wildinn-wheel-theme',
      theme: document.documentElement.dataset.storeTheme === 'dark' ? 'dark' : 'light',
    }, '*');
  }

  useEffect(() => {
    const target = frame.current;
    if (!target) return;
    const request = new AbortController();
    let requested = false;
    const observer = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
      sendVisibility();
      if (!entry.isIntersecting || requested) return;
      requested = true;
      fetch(wheelPath, { signal: request.signal })
        .then(response => {
          if (!response.ok) throw new Error('Product review wheel unavailable');
          return response.text();
        })
        .then(setWheel)
        .catch(() => { if (!request.signal.aborted) setFailed(true); });
    });
    observer.observe(target);
    const themeObserver = new MutationObserver(sendVisibility);
    themeObserver.observe(document.documentElement, { attributeFilter: ['data-store-theme'] });
    return () => {
      observer.disconnect();
      themeObserver.disconnect();
      request.abort();
    };
  }, []);

  return (
    <ScrollRevealSection id="wildlife-wheel" className={styles.section} aria-labelledby="product-review-wheel-title">
      <div className={styles.copy}>
        <h2 id="product-review-wheel-title">Product reviews</h2>
        <p>Sample reviews for the shop preview.</p>
      </div>
      {failed ? (
        <a className={styles.wheelFallback} href={wheelPath}>Open the product review wheel</a>
      ) : (
        <iframe ref={frame} className={styles.wheel} srcDoc={wheel} onLoad={sendVisibility}
          title="Product review wheel" tabIndex={wheel ? undefined : -1} sandbox="allow-scripts" />
      )}
    </ScrollRevealSection>
  );
}
