import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { LandingLink } from './landing-media';
import '../app/store-footer.css';

export function StoreFooter({ showQuickLinks = false }: { showQuickLinks?: boolean }) {
  return (
    <footer className="ri-footer">
      <div className="ri-footer-grid">
        <div>
          <h2>Stay a little wild.</h2>
          <p>New collections, stories and field notes.</p>
          <Link href="/account" className="ri-footer-invite">
            Create your WILD INN account <ArrowRight size={20} />
          </Link>
          <small>Keep your favourites and orders in one place.</small>
        </div>
        <div>
          <h3>Help & information</h3>
          <Link href="/faq">Shipping & FAQs</Link>
          <Link href="/orders">Track orders</Link>
          <Link href="/account">Your account</Link>
          <Link href="/photo-credits">Image credits</Link>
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
            WILD INN brings the wilderness into your everyday. Wildlife-inspired apparel and
            keepsakes, with a pack of seeds to help you leave a greener footprint.
          </p>
          <Link href="/store/about">
            Our purpose <ArrowRight size={15} />
          </Link>
        </div>
      </div>
      <div className="ri-footer-bottom">
        <span>India</span>
        <span>© {new Date().getFullYear()}, WILD INN.</span>
        <span>Wild at heart. Rooted in purpose.</span>
      </div>
    </footer>
  );
}
