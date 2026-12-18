import type { MetadataRoute } from 'next';
import { clinic } from '@/content/clinic';

/** Search and AI answer crawlers may read everything. Model-training crawlers may not. */
const TRAINING_CRAWLERS = [
  'GPTBot',
  'ClaudeBot',
  'CCBot',
  'Applebot-Extended',
  'meta-externalagent',
  'Amazonbot',
  'Bytespider',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/' },
      { userAgent: TRAINING_CRAWLERS, disallow: '/' },
      // Google-Extended also decides whether Gemini may quote the site, so it keeps the pages
      // and only loses the patient photographs.
      { userAgent: 'Google-Extended', allow: '/', disallow: '/assets/images/proof/' },
    ],
    sitemap: `${clinic.url}/sitemap.xml`,
  };
}
