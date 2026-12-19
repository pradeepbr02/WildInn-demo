'use client';
import { StoreFooter } from './store-footer';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LoadingImage } from '@/shared/loading-image';
import { ThemeToggle } from '@/shared/theme-toggle';
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Leaf,
  Menu,
  Search,
  Sprout,
  Truck,
  UserRound,
} from 'lucide-react';
import { useStore } from './store-provider';
import { VisitorSignIn } from './visitor-sign-in';
import { BagPreview } from './bag-preview';
import { StoreAssistant } from './store-assistant';
import { StoreDialog } from './store-dialog';
import { StoreBackdrop } from './store-hero-atmosphere';
import { StoreBenefitsMarquee } from './store-marquee';
import { brandImage } from '@/lib/media';

const announcements = [
  { label: 'Free delivery on orders of ₹999+', href: '/faq' },
  { label: 'A pack of seeds with every purchase', href: '/store/about' },
];

const apparelCollections = [
  { label: 'Men', href: '/shop?collection=men' },
  { label: 'Women', href: '/shop?collection=women' },
];

export function Brand({ light = false, store = false }: {
  light?: boolean;
  replayOnHover?: boolean;
  store?: boolean;
}) {
  return (
    <Link
      href={store ? '/store' : '/'}
      className={`brand ri-brand ${light ? 'ri-brand-light' : ''}`}
      aria-label={store ? 'Wildinn Store home' : 'WILD INN home'}
    >
      <img src={brandImage} alt="" />
      {store ? (
        <span className="ri-brand-lockup">
          <span>Wildinn</span>
          <span className="ri-brand-section">Store</span>
        </span>
      ) : (
        <span>WILD INN</span>
      )}
    </Link>
  );
}
export function Shell({
  children,
  whatsappNumber,
  storeOnly = false,
}: {
  children: ReactNode;
  whatsappNumber?: string;
  storeOnly?: boolean;
}) {
  const { categories, products, customer, visitorSignedOut } = useStore();
  const path = usePathname();
  const shopHome = path === '/store';
  const router = useRouter();
  const [panel, setPanel] = useState<'menu' | 'search' | null>(null);
  const [search, setSearch] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 40);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  useEffect(() => {
    setPanel(null);
  }, [path]);
  const matches = search.trim()
    ? products.filter((p) => p.name.toLowerCase().includes(search.trim().toLowerCase())).slice(0, 4)
    : [];
  if (path === '/admin' || path.startsWith('/admin/')) return <>{children}</>;
  return (
    <div
      className={`reference-store ${shopHome ? 'ri-home-page' : ''} ${scrolled ? 'ri-scrolled' : ''}`}
    >
      <StoreBackdrop />
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      {shopHome ? <StoreBenefitsMarquee /> : (
        <div className="ri-announcement">
          <div>
            {announcements.map(({ label, href }) => (
              <Link href={href} key={href}>{label}</Link>
            ))}
          </div>
        </div>
      )}
      <header className="ri-header">
        <div className="ri-header-inner">
          <div className="ri-mobile-tools">
            <button
              className="ri-icon"
              aria-label="Open navigation menu"
              onClick={() => setPanel('menu')}
            >
              <Menu />
            </button>
            <button className="ri-icon" aria-label="Open search" onClick={() => setPanel('search')}>
              <Search />
            </button>
          </div>
          <Brand store />
          <nav aria-label="Main navigation">
            <Link href="/store" aria-current={path === '/store' ? 'page' : undefined}>
              Home
            </Link>
            <div className="ri-nav-collection">
              <Link href="/shop" aria-current={path === '/shop' ? 'page' : undefined}>
                {shopHome ? 'Collections' : 'Products'}
              </Link>
              <div className="ri-nav-dropdown">
                {apparelCollections.map(({ label, href }) => (
                  <Link href={href} key={href}>
                    {label}
                    <ChevronRight size={15} />
                  </Link>
                ))}
                {categories.map((c) => (
                  <Link href={`/shop?category=${c.slug}`} key={c.id}>
                    {c.name}
                    <ChevronRight size={15} />
                  </Link>
                ))}
              </div>
            </div>
            <Link href={shopHome ? '#explore-the-wild' : '/store/about'} aria-current={path === '/store/about' ? 'page' : undefined}>
              {shopHome ? 'Our impact' : 'About'}
            </Link>
            {!storeOnly && <a href="/safari">Safaris</a>}
          </nav>
          <div className="ri-header-tools">
            <ThemeToggle area="store" className="ri-icon ri-theme-toggle" />
            <button
              className="ri-icon ri-desktop-only"
              aria-label="Open search"
              onClick={() => setPanel('search')}
            >
              <Search />
            </button>
            <Link
              className="ri-icon ri-desktop-only"
              href="/account"
              aria-label={customer ? 'Your account' : 'Sign in'}
            >
              <UserRound />
            </Link>
            <BagPreview whatsappNumber={whatsappNumber} onOpen={() => setPanel(null)} />
          </div>
        </div>
      </header>
      <StoreDialog open={panel === 'menu'} close={() => setPanel(null)} title="Menu" side="left">
        <nav className="ri-menu-links" aria-label="Mobile navigation">
          <Link href="/store" onClick={() => setPanel(null)}>
            Home
            <ChevronRight />
          </Link>
          <details className="ri-menu-collection">
            <summary>
              {shopHome ? 'Collections' : 'Products'} <ChevronDown size={20} />
            </summary>
            <div>
              <Link href="/shop" onClick={() => setPanel(null)}>
                Shop all <ChevronRight size={17} />
              </Link>
              {apparelCollections.map(({ label, href }) => (
                <Link href={href} onClick={() => setPanel(null)} key={href}>
                  {label} <ChevronRight size={17} />
                </Link>
              ))}
              {categories.map((c) => (
                <Link href={`/shop?category=${c.slug}`} onClick={() => setPanel(null)} key={c.id}>
                  {c.name}
                  <ChevronRight size={17} />
                </Link>
              ))}
            </div>
          </details>
          <Link href="/store/about" onClick={() => setPanel(null)}>
            About
            <ChevronRight />
          </Link>
          {!storeOnly && <a href="/safari">
            Safaris
            <ChevronRight />
          </a>}
        </nav>
        <div className="ri-menu-bottom">
          <Link href="/account" onClick={() => setPanel(null)}>
            <UserRound size={19} /> {customer ? 'My account' : 'Sign in'}
          </Link>
          <Link href="/orders" onClick={() => setPanel(null)}>
            Track orders
          </Link>
          <span>India</span>
        </div>
      </StoreDialog>
      <StoreDialog open={panel === 'search'} close={() => setPanel(null)} title="Search" side="top">
        <form
          className="ri-search-form"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            setPanel(null);
            router.push(search.trim() ? `/shop?q=${encodeURIComponent(search.trim())}` : '/shop');
          }}
        >
          <Search />
          <input
            ref={input}
            autoFocus
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search for…"
            aria-label="Search products"
          />
          <button className="ri-pill" type="submit">
            Search
            <ArrowRight size={17} />
          </button>
        </form>
        <div className="ri-search-results">
          {search.trim() ? (
            <>
              <p>{matches.length ? 'Products' : 'No products found. Try another search.'}</p>
              {matches.map((p) => (
                <Link key={p.id} href={`/products/${p.slug}`} onClick={() => setPanel(null)}>
                  <div className="ri-search-photo">
                    <LoadingImage src={p.images[0]} alt="" />
                  </div>
                  {p.name}
                  <ChevronRight size={17} />
                </Link>
              ))}
            </>
          ) : (
            <>
              <p>Explore the collection</p>
              <div className="ri-search-categories">
                {categories.map((c) => (
                  <Link href={`/shop?category=${c.slug}`} key={c.id} onClick={() => setPanel(null)}>
                    {c.name}
                    <ChevronRight size={15} />
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </StoreDialog>
      <main id="main">{children}</main>
      {(path === '/store' || path === '/shop' || path.startsWith('/products/')) && (
        <VisitorSignIn signedOut={visitorSignedOut && !customer} />
      )}
      {path !== '/store' && (
        <section className="ri-why">
          <h2>Why shop with us?</h2>
          <div>
            <article>
              <Truck size={33} />
              <h3>A little closer to the wild</h3>
              <p>Shipping within India. Free on orders ₹999+.</p>
            </article>
            <article>
              <Sprout size={33} />
              <h3>Grow something good</h3>
              <p>Our promise: one seed pack per fulfilled order.</p>
            </article>
            <article>
              <Leaf size={33} />
              <h3>Made for nature lovers</h3>
              <p>Wildlife-inspired designs. Everyday reminders.</p>
            </article>
          </div>
        </section>
      )}
      <StoreFooter shopHome={shopHome} />
      <StoreAssistant whatsappNumber={whatsappNumber} />
    </div>
  );
}
