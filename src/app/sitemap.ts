import type { MetadataRoute } from 'next';
import { clinic } from '@/content/clinic';
import { procedures } from '@/content/procedures';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: clinic.url, priority: 1 },
    { url: `${clinic.url}/services`, priority: 0.9 },
    { url: `${clinic.url}/consultation`, priority: 0.9 },
    { url: `${clinic.url}/about-us`, priority: 0.8 },
    ...procedures.map(({ slug }) => ({ url: `${clinic.url}/procedures/${slug}`, priority: 0.7 })),
  ];
}
