import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { LandingLink } from './landing-media';
import { StoreNewsletter } from './store-newsletter';
import '../app/store-footer.css';

export function StoreFooter({ showQuickLinks = false, shopHome = false }: { showQuickLinks?: boolean; shopHome?: boolean }) {
  const prefetch = showQuickLinks ? false : undefined;
  return (
    <footer className={`ri-footer${shopHome ? ' ri-footer-campaign' : ''}`}>
      <div className="ri-footer-grid">
        <div>
          <h2>{shopHome ? 'Wildinn Store' : 'Stay a little wild.'}</h2>
          <p>{shopHome ? 'Wildlife-inspired apparel and keepsakes.' : 'New collections, stories and field notes.'}</p>
          {shopHome ? <StoreNewsletter /> : (
            <>
              <Link href="/account" prefetch={prefetch} className="ri-footer-invite">
                Create your Wildinn account <ArrowRight size={20} />
              </Link>
              <small>Keep your favourites and orders in one place.</small>
            </>
          )}
        </div>
        {shopHome && <div>
          <h3>Explore the store</h3>
          <Link href="/shop">All products</Link>
          <Link href="/shop?category=tshirts">Apparel</Link>
          <Link href="/store#shop-categories">Shop by category</Link>
          <Link href="/store#explore-the-wild">Our impact</Link>
        </div>}
        <div>
          <h3>Help & information</h3>
          <Link href="/faq" prefetch={prefetch}>Shipping & FAQs</Link>
          <Link href="/orders" prefetch={prefetch}>Track orders</Link>
          <Link href="/account" prefetch={prefetch}>Your account</Link>
          <Link href="/photo-credits" prefetch={prefetch}>Image credits</Link>
        </div>
        <div>
          {showQuickLinks && (
            <nav className="ri-footer-quick-links" aria-labelledby="landing-footer-quick-links">
              <h3 id="landing-footer-quick-links">Quick links</h3>
              <LandingLink href="/safari">Safari Booking</LandingLink>
              <LandingLink href="/store">Wildlife Shop</LandingLink>
            </nav>
          )}
          <h3>About</h3>
          <p>
            Wildinn brings the wilderness into your everyday. Wildlife-inspired apparel and
            keepsakes, with a pack of seeds to help you leave a greener footprint.
          </p>
          <Link href="/store/about" prefetch={prefetch}>
            Our purpose <ArrowRight size={15} />
          </Link>
          {shopHome && <a href="https://www.instagram.com/wild.inn_/">Wildinn on Instagram</a>}
        </div>
      </div>
      <div className="ri-footer-bottom">
        <span>India</span>
        <span>© {new Date().getFullYear()}, Wildinn.</span>
        <span>Wild at heart. Rooted in purpose.</span>
      </div>
    </footer>
  );
}
