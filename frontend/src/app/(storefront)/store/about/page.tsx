import { About } from '@/components/info';
import { pageMetadata } from '@/lib/seo';
export const metadata = pageMetadata(
  'Our Wildlife Conservation Story',
  'Meet Wild Inn and learn about the seed pack included with each fulfilled wildlife shop order.',
  '/store/about',
);
export default function Page() {
  return <About />;
}
