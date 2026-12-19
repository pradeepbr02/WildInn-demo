import { Home } from '@/components/catalog';
import { pageMetadata } from '@/lib/seo';
import '@astryxdesign/core/astryx.css';
import '@astryxdesign/theme-neutral/theme.css';

export const metadata = pageMetadata(
  'Wildlife Souvenirs & Safari-Inspired Apparel',
  'Shop wildlife-inspired apparel and souvenirs from Wildinn. We give 20% of profits to wildlife conservation and include a seed pack with every fulfilled order.',
  '/store',
);

export default function Page() {
  return <Home />;
}
