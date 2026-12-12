import Link from 'next/link';

export function PurchaseTerms() {
  return (
    <p className="summary-note purchase-terms">
      India delivery ₹59, free from an item subtotal of ₹999.{' '}
      <Link href="/faq#delivery-and-returns">Delivery and returns</Link>
    </p>
  );
}
