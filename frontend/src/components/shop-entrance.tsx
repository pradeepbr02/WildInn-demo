import Link from 'next/link';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { StoreHut } from './store-hut';
import styles from './shop-entrance.module.css';

export function ShopEntrance() {
  return (
    <section className={styles.entrance} aria-labelledby="shop-cover-title">
      <picture className={styles.backdrop} aria-hidden="true">
        <source media="(max-width: 700px)" srcSet="/souvenirs/trail-display-mobile.webp" />
        <img src="/souvenirs/trail-display.webp" alt="" fetchPriority="high" />
      </picture>
      <div className={styles.shade} aria-hidden="true" />
      <div className={styles.inset}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>Wild Inn Wildlife Shop</p>
          <h1 id="shop-cover-title">Bring the <em>wild home.</em></h1>
          <p className={styles.description}>Wildlife-inspired souvenirs, clothing and gear.</p>
          <div className={styles.links}>
            <Link className={styles.shopLink} href="/shop">Shop the collection <ArrowRight size={18} /></Link>
            <a className={styles.fieldLink} href="#collection">Field essentials <ArrowDown size={15} /></a>
          </div>
        </div>
        <StoreHut />
      </div>
    </section>
  );
}
