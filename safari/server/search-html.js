import {
  origin,
  safariDestinations,
  safariSearchPage,
  safariSearchPages,
} from '../src/data/search-pages.js';

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = (value) => String(value).replace(/[&<>"']/g, (match) => entities[match]);
const link = (path, label) => `<a href="${escape(path)}">${escape(label)}</a>`;
const jsonLd = (value) => JSON.stringify(value).replace(/</g, '\\u003c');

export function safariSitemap() {
  const urls = safariSearchPages.map(({ path }) => `<url><loc>${origin}${path}</loc></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;
}

export function safariDocument(template, path, page) {
  const title = page
    ? `${page.title} | Wild Inn`
    : path === '/safari/admin'
      ? 'Safari Admin | Wild Inn'
      : 'Safari Page Not Found | Wild Inn';
  const tags = [`<title>${escape(title)}</title>`];
  const meta = (key, name, value) => `<meta ${key}="${name}" content="${escape(value)}">`;
  if (page) {
    const url = origin + page.path;
    const image = new URL(page.image, origin).href;
    tags.push(
      meta('name', 'description', page.description),
      `<link rel="canonical" href="${url}">`,
      meta('property', 'og:type', 'website'),
      meta('property', 'og:site_name', 'Wild Inn'),
      meta('property', 'og:title', title),
      meta('property', 'og:description', page.description),
      meta('property', 'og:url', url),
      meta('property', 'og:image', image),
      meta('name', 'twitter:card', 'summary_large_image'),
      meta('name', 'twitter:title', title),
      meta('name', 'twitter:description', page.description),
      meta('name', 'twitter:image', image),
    );
    if (page.destination) {
      const nodes = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'TouristDestination',
            name: page.destination.name,
            description: page.description,
            url,
            image,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              ['Safari Booking', origin + '/safari'],
              ['Experiences', origin + '/safari/experiences'],
              [page.destination.name, url],
            ].map(([name, item], index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name,
              item,
            })),
          },
        ],
      };
      tags.push(
        `<script type="application/ld+json" data-schema-id="seo-initial">${jsonLd(nodes)}</script>`,
      );
    }
  } else {
    tags.push(meta('name', 'robots', 'noindex'));
  }

  let content = '';
  if (page) {
    let details = '';
    if (page.destination) {
      details = `<h2>Available packages</h2><ul>${page.destination.packages
        .map(
          (pack) =>
            `<li>${escape(pack.name)} · ${escape(pack.duration)} · ${escape(pack.highlights.join(', '))}</li>`,
        )
        .join('')}</ul><p>${link('/safari/contact', 'Ask about dates and booking')}</p>`;
    } else if (page.path === '/safari' || page.path === '/safari/experiences') {
      details = `<h2>Explore safari destinations</h2><ul>${safariDestinations
        .map((item) => `<li>${link(item.path, item.title)}</li>`)
        .join('')}</ul>`;
    }
    content = `<section class="safari-initial-content"><h1>${escape(page.title)}</h1>
      <p>${escape(page.description)}</p>${details}
      <nav aria-label="Wild Inn">${link('/safari/experiences', 'All safari experiences')} · ${link('/store', 'Wildlife souvenirs')}</nav>
    </section>`;
  } else if (path !== '/safari/admin') {
    content = `<section class="safari-initial-content"><h1>Safari page not found</h1><p>${link('/safari/experiences', 'Browse safari experiences')}</p></section>`;
  }

  return template
    .replace(/<title>[^<]*<\/title>/, () => tags.join('\n'))
    .replace('<template id="safari-initial-content"></template>', () => content);
}

export { safariSearchPage };
