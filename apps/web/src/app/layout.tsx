import type { Metadata, Viewport } from 'next';
import { Providers } from './providers';
import { SiteNav } from '../components/site-nav';
import { SiteFooter } from '../components/site-footer';
import { JaapBar } from '../components/jaap-bar';
import { JaapPlayerProvider } from '../lib/jaap-player';
import { JaapSyncProvider } from '../lib/jaap-sync';
import { ServiceWorkerRegister } from '../components/service-worker-register';
import { BottomNav } from '../components/bottom-nav';
import { AnalyticsTracker } from '../components/analytics-tracker';

export const metadata: Metadata = {
  title: 'Swaha Slok — Your Personal Shlok',
  description:
    'Generate your kundli, receive a personalised shlok, and chant with a live counter. Available in Hindi and English.',
  manifest: '/manifest.webmanifest',
  applicationName: 'Swaha Slok',
  other: {
    'mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-status-bar-style': 'default',
    'apple-mobile-web-app-title': 'Swaha Slok',
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/icons/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#b3541e',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>
          {/* The jaap player sits above the pages, so its audio and counter
              keep running while the visitor moves around the site. */}
          <JaapPlayerProvider>
            <JaapSyncProvider>
              <a className="skip-link" href="#main">
                Skip to content
              </a>
              <SiteNav />
              {children}
              <SiteFooter />
              <BottomNav />
              <JaapBar />
              <ServiceWorkerRegister />
              <AnalyticsTracker />
            </JaapSyncProvider>
          </JaapPlayerProvider>
        </Providers>
      </body>
    </html>
  );
}
