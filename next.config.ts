import type { NextConfig } from 'next';
import { DEVICE_SIZES, IMAGE_SIZES } from './src/lib/image-sizes';

const config: NextConfig = {
  typedRoutes: true,
  poweredByHeader: false,
  images: {
    // Photographs are prepared in every width beforehand, so the server never resizes one.
    loader: 'custom',
    loaderFile: './src/lib/image-loader.ts',
    imageSizes: IMAGE_SIZES,
    deviceSizes: DEVICE_SIZES,
  },
  async redirects() {
    return [
      // Linked from the live navigation today, where both return 404.
      { source: '/about', destination: '/about-us', permanent: true },
      { source: '/doctors', destination: '/about-us#doctors', permanent: true },
      { source: '/procedures', destination: '/services', permanent: true },
      { source: '/book', destination: '/consultation', permanent: true },
      { source: '/contact', destination: '/consultation', permanent: true },
      { source: '/treatments', destination: '/services', permanent: true },
      { source: '/faqs', destination: '/faq', permanent: true },
      ...['/gallery', '/before-and-after', '/before-after', '/results', '/proof'].map((source) => ({
        source,
        destination: '/proof-gallery',
        permanent: true,
      })),
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      {
        source: '/assets/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }],
      },
    ];
  },
};

export default config;
