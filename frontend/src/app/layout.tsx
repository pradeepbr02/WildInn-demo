import type { Metadata } from 'next';
import { siteOrigin } from '@/lib/seo';
import './globals.css';
export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: { default: 'Wild Inn | Safaris & Wildlife Shop', template: '%s | Wild Inn' },
  description:
    'Book guided wildlife safaris in South India or explore wildlife-inspired apparel and souvenirs from Wild Inn.',
  icons: { icon: { url: '/entry/landing-v1/brand-126.webp', type: 'image/webp' } },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "try{const theme=localStorage.getItem('wild-inn-store-theme');if(theme==='light'||theme==='dark')document.documentElement.dataset.storeTheme=theme}catch{}" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
