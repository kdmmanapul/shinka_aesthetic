import type { MetadataRoute } from 'next';
import { clinic } from '@/content/clinic';

/** Keeps the live site's policy: search and AI answers may read it, model training may not. */
const TRAINING_CRAWLERS = [
  'GPTBot',
  'ClaudeBot',
  'Google-Extended',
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
    ],
    sitemap: `${clinic.url}/sitemap.xml`,
  };
}
