'use client';

import Link from 'next/link';
import { ArrowUpRight, Headphones, PackageCheck, Pause, Play, Sprout, Truck } from 'lucide-react';
import { useState } from 'react';
import styles from './store-marquee.module.css';

const benefits = [
  { icon: Truck, title: 'Free shipping', detail: 'On orders of ₹999+', href: '/faq#delivery-and-returns' },
  { icon: Sprout, title: 'Seeds with every order', detail: 'One pack per fulfilled order', href: '/store/about' },
  { icon: PackageCheck, title: 'Order tracking', detail: 'View orders in your account', href: '/orders' },
  { icon: Headphones, title: 'Shopping help', detail: 'Shipping, sizing and more', href: '/faq' },
];

function MotionControl({ label, paused, onToggle }: { label: string; paused: boolean; onToggle: () => void }) {
  const Icon = paused ? Play : Pause;
  return (
    <button className={styles.control} type="button" aria-label={`${paused ? 'Play' : 'Pause'} ${label}`} onClick={onToggle}>
      <Icon size={15} aria-hidden="true" />
    </button>
  );
}

export function StoreBenefitsMarquee() {
  const [paused, setPaused] = useState(false);

  return (
    <aside className={`${styles.marquee} ${styles.benefits}`} data-paused={paused} aria-label="Why shop with Wildinn">
      <div className={styles.viewport}>
        <div className={styles.track}>
          {[false, true].map(duplicate => (
            <ul key={String(duplicate)} className={styles.benefitGroup} aria-hidden={duplicate || undefined}>
              {benefits.map(({ icon: Icon, title, detail, href }) => (
                <li key={title}>
                  <Link href={href} prefetch={false} tabIndex={duplicate ? -1 : undefined}>
                    <Icon size={16} strokeWidth={1.7} aria-hidden="true" />
                    <strong>{title}</strong>
                    <span className={styles.detail}>{detail}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <MotionControl label="shopping benefits" paused={paused} onToggle={() => setPaused(value => !value)} />
    </aside>
  );
}

export function StoreCauseMarquee() {
  const [paused, setPaused] = useState(false);

  return (
    <div className={`${styles.marquee} ${styles.cause}`} data-paused={paused}>
      <Link href="#explore-the-wild" className={styles.viewport} aria-label="Back the wild. Read our conservation promise.">
        <span className={styles.track} aria-hidden="true">
          {[0, 1].map(group => (
            <span key={group} className={styles.causeGroup}>
              <span>Back the wild.</span><ArrowUpRight size=".46em" strokeWidth={1.6} />
              <span>Protect its home.</span><ArrowUpRight size=".46em" strokeWidth={1.6} />
            </span>
          ))}
        </span>
      </Link>
      <MotionControl label="conservation marquee" paused={paused} onToggle={() => setPaused(value => !value)} />
    </div>
  );
}
