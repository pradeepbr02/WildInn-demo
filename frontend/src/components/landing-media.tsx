'use client';

import { useEffect, useState, type ComponentProps, type ReactNode } from 'react';
import Link, { useLinkStatus } from 'next/link';
import styles from '@/app/entry.module.css';

import { LoadingRing } from '@/shared/loading-ring';
import { LoadingImage } from '@/shared/loading-image';

export function LandingImage({ className, ...props }: ComponentProps<typeof LoadingImage>) {
  return (
    <div className={className}>
      <LoadingImage {...props} />
    </div>
  );
}

function ShopProgress() {
  const { pending } = useLinkStatus();
  return pending ? <LoadingRing label="Loading Wildlife Shop" /> : null;
}

export function LandingLink({
  href,
  children,
  className,
}: {
  href: '/safari' | '/store';
  children: ReactNode;
  className?: string;
}) {
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (href !== '/safari') return;
    const clear = () => setPending(false);
    window.addEventListener('pageshow', clear);
    return () => window.removeEventListener('pageshow', clear);
  }, [href]);

  if (href === '/store') {
    return (
      <Link href={href} className={className} prefetch={false}>
        {children}
        <span className={styles.linkProgress}>
          <ShopProgress />
        </span>
      </Link>
    );
  }

  return (
    <a
      href={href}
      className={className}
      onClick={(event) => {
        if (
          !event.defaultPrevented &&
          event.button === 0 &&
          !event.metaKey &&
          !event.ctrlKey &&
          !event.altKey &&
          !event.shiftKey
        ) {
          setPending(true);
        }
      }}
    >
      {children}
      <span className={styles.linkProgress}>
        {pending && <LoadingRing label="Loading Safari Booking" />}
      </span>
    </a>
  );
}
