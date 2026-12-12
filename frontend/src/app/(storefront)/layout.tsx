import { Suspense } from 'react';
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

export default function StorefrontLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<StorefrontLoading />}>
      <StorefrontShell>{children}</StorefrontShell>
    </Suspense>
  );
}

async function StorefrontShell({ children }: { children: React.ReactNode }) {
  const initial = await loadCatalog();

  return (
    <StoreProvider initial={initial}>
      <Shell whatsappNumber={process.env.WHATSAPP_ORDER_NUMBER} storeOnly={process.env.STORE_ONLY === 'true'}>
        {children}
      </Shell>
    </StoreProvider>
  );
}
