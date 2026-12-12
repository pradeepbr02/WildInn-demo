'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Headphones, PackageCheck, Plus, Sprout, Truck } from 'lucide-react';
import { featuredShopProducts } from '@/lib/shop-catalog';
import type { Product } from '@/lib/types';
import { LoadingImage } from '@/shared/loading-image';
import { useStore } from './store-provider';
import { CatalogError } from './catalog';
import { ProductCard } from './product-card';
import { ProductReviewWheel } from './conservation-reveal';
import { FieldRack, fieldRackProducts } from './field-rack';
import { ScrollRevealSection, useScrollReveal } from './scroll-reveal-section';
import { StoreHeroAtmosphere } from './store-hero-atmosphere';
import { storeFaqs } from './info';
import styles from './store-home.module.css';

const shopCategories = [
  { slug: 'tshirts', label: 'T-shirts', product: 'tiger-trails-tee', art: '/field-rack/tiger-trails-front.webp' },
  { slug: 'fridge-magnets', label: 'Magnets', product: 'tiger-country-magnet', art: '/souvenirs/tiger-country-magnet.webp' },
  { slug: 'key-chains', label: 'Keychains', product: 'forest-trail-keychain', art: '/souvenirs/forest-trail-keychain.webp' },
  { slug: 'caps', label: 'Caps', product: 'wild-at-heart-cap', art: '/souvenirs/wild-at-heart-cap.webp' },
  { slug: 'water-bottles', label: 'Bottles', product: 'evergreen-trail-bottle', art: '/souvenirs/evergreen-trail-bottle.webp' },
];

const shopServices = [
  { icon: Truck, title: 'Free shipping', detail: 'On orders of ₹999+', href: '/faq#delivery-and-returns' },
  { icon: Sprout, title: 'Seeds with every order', detail: 'One pack per fulfilled order', href: '/store/about' },
  { icon: PackageCheck, title: 'Order tracking', detail: 'View orders in your account', href: '/orders' },
  { icon: Headphones, title: 'Shopping help', detail: 'Shipping, sizing and more', href: '/faq' },
];

function shopCutout(product: Product) {
  return shopCategories.find(category => category.product === product.slug && category.slug === product.category)?.art;
}

export function WildHome() {
  const { products, categories, catalogError } = useStore();
  const hero = useRef<HTMLElement>(null);
  const [activeGarment, setActiveGarment] = useState<HTMLElement | null>(null);
  const seedBanner = useRef<HTMLElement>(null);
  const seedReveal = useScrollReveal(seedBanner);
  const picks = featuredShopProducts(products.filter(product =>
    shopCategories.some(category => category.slug === product.category),
  ));
  return (
    <>
      <section ref={hero} className={styles.hero} aria-labelledby="shop-cover-title">
        <StoreHeroAtmosphere heroRef={hero} activeGarment={activeGarment} />
        <div className={styles.heroCopy}>
          <h1 id="shop-cover-title">Wear a little <span>wild.</span></h1>
          <p>Wildlife-inspired tees, polos and layers.</p>
          <Link href="/shop" className={styles.primary}>Shop the collection <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
        <div className={styles.heroRack}>
          <FieldRack shirts={fieldRackProducts(products)} presentation="store" onPreviewChange={setActiveGarment} />
        </div>
      </section>

      <ul className={styles.services} aria-label="Shopping information">
        {shopServices.map(({ icon: Icon, title, detail, href }) => (
          <li key={title}><Link href={href}>
            <Icon size={23} aria-hidden="true" />
            <span><strong>{title}</strong><small>{detail}</small></span>
          </Link></li>
        ))}
      </ul>

      <ScrollRevealSection id="shop-categories" className={styles.collection} aria-labelledby="shop-categories-title">
        <header className={styles.sectionHeader}>
          <h2 id="shop-categories-title">Shop by category</h2>
        </header>
        <ul className={styles.categories}>
          {shopCategories.map(({ slug, label, product, art }) => {
            const hasCutout = !!catalogError || products.some(item => item.category === slug && item.slug === product);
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
      </ScrollRevealSection>

      <ScrollRevealSection className={styles.collection} id="collection" aria-labelledby="pieces-title">
        <header className={styles.sectionHeader}>
          <h2 id="pieces-title">Featured products</h2>
          <Link href="/shop">Browse all products <ArrowRight size={16} aria-hidden="true" /></Link>
        </header>
        <CatalogError />
        {picks.length > 0 && (
          <div className={styles.grid}>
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

      <aside ref={seedBanner} data-scroll-reveal={seedReveal} className={styles.seedBanner} id="explore-the-wild" aria-labelledby="store-seed-title">
        <div>
          <h2 id="store-seed-title">Something to grow.</h2>
          <p>Every fulfilled order comes with a seed pack to plant at home.</p>
          <p>1,000+ seed packs delivered</p>
          <Link href="/store/about" className={styles.primary}>Our seed-pack promise <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
        <img src="/entry/shop-workbench-v2.webp" alt="" loading="lazy" />
      </aside>

      <ProductReviewWheel />
      <ScrollRevealSection className={`${styles.collection} ${styles.faqSection}`} aria-labelledby="store-faq-title">
        <header className={styles.faqIntro}>
          <h2 id="store-faq-title">FAQs</h2>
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

