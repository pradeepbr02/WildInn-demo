import { ArrowUpRight } from 'lucide-react';
import { LegacySafariLink } from '@/components/legacy-safari-link';
import { StoreFooter } from '@/components/store-footer';
import { LandingImage, LandingLink } from '@/components/landing-media';
import { JsonLd } from '@/components/json-ld';
import { absoluteUrl, pageMetadata, siteOrigin } from '@/lib/seo';
import styles from './entry.module.css';
import { VisitorSignIn } from '@/components/visitor-sign-in';

const landingAssets = '/entry/landing-v1';
const panelSizes = '(max-width: 720px) 100vw, 50vw';

function panelSources(panel: 'safari' | 'shop', widths: number[]) {
  return widths.map(width => `${landingAssets}/${panel}-${width}.webp ${width}w`).join(', ');
}

export const metadata = {
  ...pageMetadata(
    'South India Wildlife Safaris & Wildlife Souvenirs',
    'Plan a guided wildlife safari in Kabini, Bandipur or beyond, or explore wildlife souvenirs and forest-inspired apparel from Wild Inn.',
    '/',
  ),
  title: { absolute: 'Wild Inn | South India Wildlife Safaris & Wildlife Souvenirs' },
};

export default function EntryPage() {
  return (
    <div className={styles.entry}>
      <JsonLd
        nodes={[
          {
            '@type': 'Organization',
            '@id': absoluteUrl('/#organization'),
            name: 'Wild Inn',
            url: siteOrigin,
            logo: absoluteUrl('/entry/wild-inn.webp'),
          },
          {
            '@type': 'WebSite',
            '@id': absoluteUrl('/#website'),
            name: 'Wild Inn',
            url: siteOrigin,
            publisher: { '@id': absoluteUrl('/#organization') },
          },
        ]}
      />
      <LegacySafariLink />

      <header className={styles.splitHeader}>
        <h1 className={styles.brand}>
          <img src={`${landingAssets}/brand-126.webp`} alt="" width="42" height="42" />
          Wild Inn
        </h1>
        <nav className={styles.headerNav} aria-label="Wild Inn">
          <LandingLink href="/safari">Safari Booking</LandingLink>
          <LandingLink href="/store">Wildlife Shop</LandingLink>
        </nav>
      </header>

      <main className={styles.split}>
        <section className={`${styles.panel} ${styles.safariPanel}`} aria-labelledby="safari-title">
          <LandingImage className={styles.panelPhoto} src={`${landingAssets}/safari-768.webp`}
            srcSet={panelSources('safari', [480, 768, 1040, 1280])} sizes={panelSizes}
            alt="" fetchPriority="high" decoding="async" />
          <div className={styles.panelContent}>
            <p className={styles.panelLabel}>Safari Booking</p>
            <h2 id="safari-title">Into the <em>wild.</em></h2>
            <p className={styles.panelDescription}>Guided wildlife safaris in Kabini, Bandipur, and beyond.</p>
            <LandingLink href="/safari" className={styles.panelLink}>
              Explore safaris <ArrowUpRight aria-hidden="true" size={20} />
            </LandingLink>
          </div>
        </section>
        <section className={`${styles.panel} ${styles.shopPanel}`} aria-labelledby="shop-title">
          <LandingImage className={styles.panelPhoto} src={`${landingAssets}/shop-960.webp`}
            srcSet={panelSources('shop', [640, 960, 1440])} sizes={panelSizes}
            alt="" loading="lazy" fetchPriority="low" decoding="async" />
          <div className={styles.panelContent}>
            <p className={styles.panelLabel}>Wildlife Shop</p>
            <h2 id="shop-title">Bring the <em>wild home.</em></h2>
            <p className={styles.panelDescription}>Forest-inspired apparel, souvenirs, and keepsakes.</p>
            <LandingLink href="/store" className={styles.panelLink}>
              Browse the shop <ArrowUpRight aria-hidden="true" size={20} />
            </LandingLink>
          </div>
        </section>
      </main>
      <StoreFooter showQuickLinks />
      <VisitorSignIn />
    </div>
  );
}
