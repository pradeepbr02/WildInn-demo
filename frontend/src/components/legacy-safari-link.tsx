'use client';

import { useEffect } from 'react';

// The original Safari site shared links such as /#/experiences/kabini.
export function LegacySafariLink() {
  useEffect(() => {
    const route = window.location.hash.slice(1);
    if (['collection', 'explore-the-wild', 'forest-edit'].includes(route)) {
      window.location.replace(`/store#${route === 'forest-edit' ? 'collection' : route}`);
      return;
    }

    if (
      /^\/(?:experiences(?:\/[a-z0-9-]+)?|about|contact|gallery|reels|admin)?\/?(?:\?[^#]*)?$/i.test(
        route,
      )
    ) {
      window.location.replace(`/safari${route === '/' ? '' : route}`);
    }
  }, []);

  return null;
}
