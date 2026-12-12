import Link from 'next/link';
import { ArrowUpRight, Sprout } from 'lucide-react';
export function About() {
  return (
    <section className="container section info-page wild-info">
      <header className="info-intro">
        <p className="eyebrow">ROOTED IN SOMETHING BIGGER</p>
        <h1>
          Keep a little wild.
          <br />
          <em>Give it room to grow.</em>
        </h1>
        <p className="intro">
          WILD INN is for the places we carry with us, and the future we grow together.
        </p>
      </header>
      <div className="info-card brand-story-card">
        <div>
          <Sprout size={40} />
          <h2>A keepsake with a new beginning.</h2>
          <p>
            A tiger glimpsed between the trees. Birdsong on an early trail. The quiet of a forest
            that stays with you long after you leave. Our wildlife-inspired apparel and souvenirs
            bring those connections into everyday life.
          </p>
          <p>
            Our launch commitment is simple: one pack of seeds with every fulfilled order. Plant
            them in a suitable place, follow the growing instructions, and make a little room for
            green.
          </p>
          <p>
            We chose seed packs as our first conservation action. We do not currently claim verified
            trees planted, carbon offsets, or a planting partner. Seed species, sourcing and
            regional growing instructions will be published before sales open.
          </p>
          <Link href="/shop" className="button primary">
            Explore the collection <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="brand-reference">
          <img src="/forest/planting-seedling.webp" loading="lazy" alt="Hands planting a young tree in the soil" />
        </div>
      </div>
      <p className="info-disclosure">
        This store currently offers checkout previews. Preview orders do not take payment, book a
        courier, or dispatch seed packs. Product prices and specifications are launch previews.
        Supplied apparel images are design references; accessory images are original design
        concepts.
      </p>
    </section>
  );
}
export const storeFaqs = [
  [
    'What comes with my purchase?',
    'Our launch commitment is one seed pack per fulfilled order, regardless of the number of items. Seed species and planting instructions will be confirmed before sales open. Preview orders do not dispatch seed packs or count as trees planted.',
  ],
  [
    'Which sizes are available?',
    'Apparel is available in S, M, L, XL and XXL. Caps, magnets and key chains are one size; the bottle is 750 ml. Each variant has independent stock. Size charts will be confirmed before launch.',
  ],
  [
    'How much is shipping?',
    'Shipping within India is ₹59, free from a ₹999 item subtotal before discounts. Review the total during checkout.',
    'delivery-and-returns',
  ],
  [
    'What are the return and exchange terms?',
    'Checkout is currently a preview and no orders are dispatched. Return and exchange terms will be published before paid orders open.',
    'returns',
  ],
  [
    'Can I pay or book delivery?',
    'This retains the original project’s preview checkout. You can register, save addresses, add items and reserve stock for 15 minutes. Online payments and courier bookings are not integrated yet.',
  ],
  [
    'Does adding to my bag hold stock?',
    'Your bag does not reserve stock. Starting checkout creates an atomic 15-minute inventory reservation. Cancelling or expiration releases the hold.',
  ],
  [
    'How can I track an order?',
    'Sign in and visit Your orders. Order details include the original items, totals, delivery address and fulfillment status. Preview orders remain unpaid and undispatched.',
  ],
  [
    'Can I change my address?',
    'Add, edit or remove addresses from your account. A checkout retains its original address snapshot. Cancel and restart the checkout to change it.',
  ],
  [
    'How do I care for my items?',
    'See Materials & care on each product page. Material composition and final size charts are awaiting confirmation. Follow the instructions included with your product.',
  ],
  [
    'Do you plant a tree for each order?',
    'Our first program supplies seeds to customers. It does not automatically plant trees or measure survival. We will publish evidence and terms before making claims about a future planting program.',
  ],
];

export function FAQ() {
  return (
    <section className="container section info-page wild-info">
      <header className="info-intro">
        <p className="eyebrow">FIELD NOTES</p>
        <h1>Curious by nature.</h1>
        <p className="intro">A few things to know before your next adventure.</p>
      </header>
      <div className="faq-list">
        {storeFaqs.map(([q, a, id]) => (
          <details key={q} id={id} open={id ? true : undefined}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
      <Link href="/orders" className="button primary">
        Your orders <ArrowUpRight size={18} />
      </Link>
    </section>
  );
}
