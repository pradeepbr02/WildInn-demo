import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { safariPath } from '../lib/paths';
import { origin, safariSearchPage } from '../data/search-pages.js';

interface SEOProps {
  structuredData?: Record<string, unknown> | Record<string, unknown>[];
}

export default function SEO({ structuredData }: SEOProps) {
  const { pathname } = useLocation();

  useEffect(() => {
    const path = safariPath(pathname === '/' ? '' : pathname);
    const page = safariSearchPage(path);
    const robots = document.querySelector('meta[name="robots"]');
    if (!page) {
      document.title =
        path === '/safari/admin' ? 'Safari Admin | Wild Inn' : 'Safari Page Not Found | Wild Inn';
      document.querySelector('link[rel="canonical"]')?.remove();
      document
        .querySelectorAll(
          'meta[property^="og:"], meta[name^="twitter:"], meta[name="description"], script[data-schema-id]',
        )
        .forEach((element) => element.remove());
      if (robots) robots.setAttribute('content', 'noindex');
      else {
        const tag = document.createElement('meta');
        tag.name = 'robots';
        tag.content = 'noindex';
        document.head.appendChild(tag);
      }
      return;
    }
    robots?.remove();
    // 1. Title
    const formattedTitle = `${page.title} | Wild Inn`;
    document.title = formattedTitle;

    // 2. Canonical
    const canonicalUrl = origin + page.path;
    const image = new URL(page.image, origin).href;

    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    // 3. Meta Description
    const metaDescValue = page.description;
    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement('meta');
      metaDescription.setAttribute('name', 'description');
      document.head.appendChild(metaDescription);
    }
    metaDescription.setAttribute('content', metaDescValue);

    // Helper to set meta tags
    const setMetaTag = (attrName: string, attrVal: string, contentVal: string) => {
      let element = document.querySelector(`meta[${attrName}="${attrVal}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attrName, attrVal);
        document.head.appendChild(element);
      }
      element.setAttribute('content', contentVal);
    };

    // 4. Open Graph Tags
    setMetaTag('property', 'og:title', formattedTitle);
    setMetaTag('property', 'og:description', metaDescValue);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:type', 'website');
    setMetaTag('property', 'og:image', image);
    setMetaTag('property', 'og:site_name', 'Wild Inn');

    // 5. Twitter Card Tags
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', formattedTitle);
    setMetaTag('name', 'twitter:description', metaDescValue);
    setMetaTag('name', 'twitter:image', image);

    // 6. JSON-LD Structured Data
    // Remove old schema script tags
    const existingScripts = document.querySelectorAll('script[data-schema-id]');
    existingScripts.forEach((script) => script.remove());

    if (structuredData) {
      const schemas = Array.isArray(structuredData) ? structuredData : [structuredData];
      schemas.forEach((schema, idx) => {
        const script = document.createElement('script');
        script.setAttribute('type', 'application/ld+json');
        script.setAttribute('data-schema-id', `seo-schema-${idx}`);
        script.textContent = JSON.stringify(schema);
        document.head.appendChild(script);
      });
    }

    return () => {
      // Cleanup schemas on unmount
      const scriptsToClean = document.querySelectorAll('script[data-schema-id]');
      scriptsToClean.forEach((script) => script.remove());
    };
  }, [pathname, structuredData]);

  return null;
}
