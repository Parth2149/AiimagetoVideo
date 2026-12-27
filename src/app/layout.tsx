import type { Metadata, Viewport } from 'next';
import { Instrument_Sans } from 'next/font/google';
import './globals.css';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import JsonLd from '@/components/site/JsonLd';
import { absolute, PUBLISHER, SITE_NAME, SITE_SUMMARY, SITE_URL } from '@/lib/site';

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#FBF9F5',
  width: 'device-width',
  initialScale: 1,
};

// Canonical and share tags are set per page with pageMeta(), so a new page never inherits the home page's.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Videlto: Free Product Photo to Video Ad Maker', template: '%s | Videlto' },
  description: SITE_SUMMARY,
  applicationName: SITE_NAME,
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-video-preview': -1, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.png', type: 'image/png', sizes: '512x512' },
    ],
    apple: [{ url: '/apple-icon.png', sizes: '192x192', type: 'image/png' }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={instrumentSans.variable}>
      <body className="flex min-h-screen flex-col bg-canvas text-ink antialiased">
        <JsonLd
          graph={[
            { '@type': 'Organization', ...PUBLISHER, name: SITE_NAME, url: SITE_URL, logo: absolute('/icon.png'), description: SITE_SUMMARY },
            { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL, name: SITE_NAME, description: SITE_SUMMARY, inLanguage: 'en', publisher: PUBLISHER },
          ]}
        />
        <Header />
        <main id="content" tabIndex={-1} className="flex flex-1 flex-col outline-none">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
