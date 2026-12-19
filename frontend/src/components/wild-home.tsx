'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Plus } from 'lucide-react';
import { featuredShopProducts } from '@/lib/shop-catalog';
import type { Product } from '@/lib/types';
import { LoadingImage } from '@/shared/loading-image';
import { useStore } from './store-provider';
import { CatalogError } from './catalog';
import { ProductCard } from './product-card';
import { ScrollRevealSection, useScrollReveal } from './scroll-reveal-section';
import { storeFaqs } from './info';
import { StoreApparelCompare, StoreFeaturedProduct } from './store-apparel-showcase';
import { StoreTigerStory } from './store-tiger-story';
import { StoreTrailShirt } from './store-trail-shirt';
import { StoreCauseMarquee } from './store-marquee';
import styles from './store-home.module.css';

const shopCategories = [
  { slug: 'tshirts', label: 'T-shirts', product: 'each-one-counts-polo', art: '/store-hero/each-one-counts-polo.webp' },
  { slug: 'fridge-magnets', label: 'Magnets', product: 'tiger-country-magnet', art: '/souvenirs/tiger-country-magnet.webp' },
  { slug: 'key-chains', label: 'Keychains', product: 'forest-trail-keychain', art: '/souvenirs/forest-trail-keychain.webp' },
  { slug: 'caps', label: 'Caps', product: 'wild-at-heart-cap', art: '/souvenirs/wild-at-heart-cap.webp' },
  { slug: 'water-bottles', label: 'Bottles', product: 'evergreen-trail-bottle', art: '/souvenirs/evergreen-trail-bottle.webp' },
];

function StoreHero() {
  return (
    <section className={styles.campaign} aria-labelledby="store-hero-title">
      <picture className={styles.campaignPicture}>
        <source media="(max-width: 600px)" srcSet="/store-hero/tiger-portrait-640.webp" />
        <img
          className={styles.campaignImage}
          src="/store-hero/tiger-portrait.webp"
          alt=""
          width={760}
          height={504}
          fetchPriority="high"
          decoding="async"
        />
      </picture>
      <div className={styles.campaignCopy}>
        <p className={styles.campaignEyebrow}>Wildinn Store</p>
        <h1 id="store-hero-title">Wear a little <em>wild.</em></h1>
        <p className={styles.campaignLead}>Wildlife-inspired clothing and keepsakes that help protect the wild.</p>
        <div className={styles.campaignActions}>
          <Link href="/shop" prefetch={false} className={styles.campaignAction}>
            Shop the collection <ArrowUpRight size={19} aria-hidden="true" />
          </Link>
          <Link href="#explore-the-wild" className={styles.campaignImpact}>
            Our impact <ArrowDown size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function shopCutout(product: Product) {
  if (product.category === 'tshirts') {
    return product.slug === 'tiger-trails-tee' ? '/store-hero/tiger-trails-tee.webp' : undefined;
  }
  return shopCategories.find(category => category.product === product.slug && category.slug === product.category)?.art;
}

export function WildHome() {
  const { products, categories, catalogError, catalogPending } = useStore();
  const featuredRail = useRef<HTMLDivElement>(null);
  const [railEdges, setRailEdges] = useState({ start: true, end: true });
  const categoryCards = useRef<HTMLUListElement>(null);
  const categoryReveal = useScrollReveal(categoryCards);
  const seedBanner = useRef<HTMLElement>(null);
  const seedReveal = useScrollReveal(seedBanner);
  const picks = featuredShopProducts(products.filter(product =>
    shopCategories.some(category => category.slug === product.category),
  ));
  const trailTee = products.find(product => product.slug === 'tiger-trails-tee');
  const featuredPolo = products.find(product => product.slug === 'each-one-counts-polo');

  useEffect(() => {
    const rail = featuredRail.current;
    if (!rail) return;
    updateRailEdges(rail);
    const observer = new ResizeObserver(() => updateRailEdges(rail));
    observer.observe(rail);
    return () => observer.disconnect();
  }, [picks.length]);

  function updateRailEdges(rail: HTMLDivElement) {
    const start = rail.scrollLeft < 2;
    const end = rail.scrollWidth - rail.clientWidth - rail.scrollLeft < 2;
    setRailEdges(previous => previous.start === start && previous.end === end ? previous : { start, end });
  }

  function stepRail(direction: number) {
    const rail = featuredRail.current;
    const card = rail?.firstElementChild;
    if (!rail || !card) return;
    const gap = parseFloat(getComputedStyle(rail).columnGap) || 0;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    rail.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior: reduce ? 'instant' : 'smooth' });
  }

  return (
    <>
      <StoreHero />

      <ScrollRevealSection className={`${styles.collection} ${styles.forestFeatured}`} id="collection" aria-labelledby="pieces-title">
        <header className={styles.sectionHeader}>
          <h2 id="pieces-title">Featured collection</h2>
          <div className={styles.featuredActions}>
            <Link href="/shop">View all products <ArrowUpRight size={16} aria-hidden="true" /></Link>
            {(!railEdges.start || !railEdges.end) && <div className={styles.railControls} role="group" aria-label="Featured collection controls">
              <button type="button" aria-label="Previous product" disabled={railEdges.start} onClick={() => stepRail(-1)}><ArrowLeft size={18} /></button>
              <button type="button" aria-label="Next product" disabled={railEdges.end} onClick={() => stepRail(1)}><ArrowRight size={18} /></button>
            </div>}
          </div>
        </header>
        {catalogPending && <p role="status">Loading products…</p>}
        <CatalogError />
        {picks.length > 0 && (
          <div ref={featuredRail} className={styles.grid} onScroll={event => updateRailEdges(event.currentTarget)}>
            {picks.map(product => {
              const image = shopCutout(product);
              return (
                <ProductCard key={product.id} product={product} media={{
                  className: image ? `${styles.featuredStage} ${styles.featuredCutout}` : styles.featuredStage,
                  image,
                }} />
              );
            })}
          </div>
        )}
      </ScrollRevealSection>

      <StoreCauseMarquee />

      <section id="shop-categories" className={`${styles.collection} ${styles.forestCategories}`} aria-labelledby="shop-categories-title">
        <header className={styles.sectionHeader}>
          <h2 id="shop-categories-title">Shop by category</h2>
          <Link href="/shop">Browse the store <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </header>
        <ul ref={categoryCards} className={styles.categories} data-scroll-reveal={categoryReveal}>
          {shopCategories.map(({ slug, label, product, art }) => {
            const hasCutout = catalogPending || !!catalogError || products.some(item => item.category === slug && item.slug === product);
            const image = hasCutout ? art : (
              products.find(item => item.category === slug && item.images[0])?.images[0]
              ?? categories.find(category => category.slug === slug)?.image
            );
            return (
              <li key={slug}>
                <Link className={styles.category} href={`/shop?category=${slug}`}>
                  <div className={styles.categoryPhoto} data-category={slug} data-cutout={hasCutout || undefined}>
                    {image && <LoadingImage src={image} alt="" loading="lazy" />}
                  </div>
                  <span>{label}<ArrowUpRight size={18} aria-hidden="true" /></span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section ref={seedBanner} data-scroll-reveal={seedReveal} className={styles.seedBanner} id="explore-the-wild" aria-labelledby="store-seed-title">
        <div>
          <h2 id="store-seed-title">Our conservation promise</h2>
          <dl className={styles.conservationFacts}>
            <div><dt>20%</dt><dd>of profits go to wildlife conservation.</dd></div>
          </dl>
        </div>
        <figure className={styles.seedStory}>
          <picture className={styles.seedPicture}>
            <source media="(max-width: 760px)" srcSet="/forest/conservation-wildlife-720.webp" />
            <img
              className={styles.seedArtwork}
              src="/forest/conservation-wildlife.webp"
              alt="Earth rising above a forest with a tiger, elephants, a spotted deer and a hornbill"
              width={1200}
              height={800}
              loading="lazy"
              decoding="async"
            />
          </picture>
          <figcaption>
            <p><strong>1 seed pack</strong> with every fulfilled order.</p>
            <Link href="/store/about">Read our seed-pack promise <ArrowUpRight size={17} aria-hidden="true" /></Link>
          </figcaption>
        </figure>
      </section>

      <StoreTrailShirt productHref={trailTee ? `/products/${trailTee.slug}` : '/shop?category=tshirts'} />
      <StoreTigerStory />
      <StoreApparelCompare />
      {featuredPolo && <StoreFeaturedProduct product={featuredPolo} />}

      <ScrollRevealSection className={`${styles.collection} ${styles.faqSection}`} aria-labelledby="store-faq-title">
        <header className={styles.faqIntro}>
          <h2 id="store-faq-title">Shopping FAQs</h2>
          <Link href="/faq">View all FAQs <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </header>
        <div className={styles.faqList}>
          {storeFaqs.slice(0, 5).map(([question, answer]) => (
            <details key={question}>
              <summary>{question}<Plus size={18} aria-hidden="true" /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </ScrollRevealSection>
    </>
  );
}

