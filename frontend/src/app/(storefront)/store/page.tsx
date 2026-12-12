import { Home } from '@/components/catalog';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata(
  'Wildlife Souvenirs & Safari-Inspired Apparel',
  'Explore wildlife-themed T-shirts, caps, fridge magnets, keychains and other souvenirs from Wild Inn in India.',
  '/store',
);

export default function Page() {
  return <Home />;
}
