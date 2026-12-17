import type { Metadata, Viewport } from 'next';
import { type ReactNode } from 'react';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { JsonLd } from '@/components/JsonLd';
import { clinic } from '@/content/clinic';
import { clinicSchema } from '@/lib/schema';
import './globals.css';

const description =
  'Natural-looking cosmetic surgery and aesthetic treatments, planned around you. Visit SHINKA in Aseana City, Parañaque, or request a private consultation.';

export const metadata: Metadata = {
  metadataBase: new URL(clinic.url),
  title: {
    default: 'SHINKA | Cosmetic Surgery and Aesthetic Medicine in Parañaque',
    template: '%s | SHINKA',
  },
  description,
  openGraph: {
    type: 'website',
    siteName: clinic.legalLine,
    locale: 'en_PH',
    images: [
      {
        url: '/assets/images/og.jpg',
        width: 1200,
        height: 630,
        alt: 'A woman looks at herself in an oval bronze mirror on a sunlit wall, with the SHINKA name.',
      },
    ],
  },
  twitter: { card: 'summary_large_image' },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: '#ffffff',
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-PH" data-scroll-behavior="smooth">
      <head>
        <link
          rel="preload"
          href="/assets/fonts/zen-old-mincho-400.woff2"
          as="font"
          type="font/woff2"
          crossOrigin=""
        />
        <link
          rel="preload"
          href="/assets/fonts/zen-kaku-gothic-400.woff2"
          as="font"
          type="font/woff2"
          crossOrigin=""
        />
      </head>
      <body>
        <a
          href="#main"
          className="fixed top-2 left-2 z-50 -translate-y-20 bg-ink px-5 py-3 text-white focus:translate-y-0"
        >
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <JsonLd data={clinicSchema()} />
      </body>
    </html>
  );
}
