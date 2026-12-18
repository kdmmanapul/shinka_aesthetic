import type { Metadata, Viewport } from 'next';
import { type ReactNode } from 'react';
import { Header } from '@/components/layout/Header';
import { SmoothScroll } from '@/components/layout/SmoothScroll';
import { JsonLd } from '@/components/JsonLd';
import { clinic } from '@/content/clinic';
import { FigureStage } from '@/experience/figure/FigureStage';
import { SandStage } from '@/experience/sand/SandStage';
import { SITE_DESCRIPTION, SITE_TITLE } from '@/lib/metadata';
import { clinicSchema } from '@/lib/schema';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(clinic.url),
  title: {
    default: SITE_TITLE,
    template: '%s | SHINKA',
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: 'website',
    siteName: clinic.legalLine,
    locale: 'en_PH',
    images: [
      {
        url: '/assets/images/og.jpg',
        width: 1200,
        height: 630,
        alt: 'An illustrated woman in a bright room, beside the words “We don’t change who you are.”',
      },
    ],
  },
  twitter: { card: 'summary_large_image' },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: '#d9d7d2',
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-PH" suppressHydrationWarning>
      <head>
        <link
          rel="preload"
          href="/assets/fonts/shippori-mincho-400.woff2"
          as="font"
          type="font/woff2"
          crossOrigin=""
        />
        <link
          rel="preload"
          href="/assets/fonts/zen-kaku-gothic-new-400.woff2"
          as="font"
          type="font/woff2"
          crossOrigin=""
        />
        {/* Lets CSS hide not-yet-revealed type only when there is a script to reveal it. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <a
          href="#main"
          className="fixed top-2 left-2 z-50 -translate-y-20 bg-sumi px-5 py-3 text-gofun focus:translate-y-0"
        >
          Skip to content
        </a>
        <SandStage />
        <FigureStage />
        <SmoothScroll>
          <Header />
          <main id="main" className="relative">
            {children}
          </main>
        </SmoothScroll>
        <JsonLd data={clinicSchema()} />
      </body>
    </html>
  );
}
