import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Shell } from '@/components/shell';
import { StoreProvider } from '@/components/store-provider';
import { loadCatalog } from '@/lib/catalog';
import StorefrontLoading from './loading';
import '../brand.css';
import '../pantry.css';
import '../catalog.css';
import '../identity.css';
import '../assistant.css';
import '../reviews.css';
import '../bag-preview.css';
import '../search.css';
import '../wild.css';
import '../reference.css';
import '../store-theme.css';
import '../store-light.css';

export const metadata: Metadata = {
  title: { default: 'Wildinn Store', template: '%s | Wildinn' },
};

export default function StorefrontLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<StorefrontLoading />}>
      <StoreProvider catalog={loadCatalog()}>
        <Shell whatsappNumber={process.env.WHATSAPP_ORDER_NUMBER} storeOnly={process.env.STORE_ONLY === 'true'}>
          {children}
        </Shell>
      </StoreProvider>
    </Suspense>
  );
}
