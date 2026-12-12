import { FAQ } from '@/components/info';
import { pageMetadata } from '@/lib/seo';
export const metadata = pageMetadata(
  'Wildlife Shop Shipping, Sizing & FAQs',
  'Find answers about Wild Inn wildlife souvenirs, apparel sizing, shipping in India and the seed-pack promise.',
  '/faq',
);
export default function Page() {
  return <FAQ />;
}
