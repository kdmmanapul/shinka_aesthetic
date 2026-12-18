import type { MetadataRoute } from 'next';
import { clinic, CONTENT_DATE } from '@/content/clinic';
import { pair, proofCases } from '@/content/proof';
import { procedures } from '@/content/procedures';

const entry = (path: string, priority: number, images?: string[]) => ({
  url: `${clinic.url}${path}`,
  lastModified: CONTENT_DATE,
  priority,
  ...(images && { images }),
});

export default function sitemap(): MetadataRoute.Sitemap {
  const proofImages = proofCases.flatMap((item) =>
    item.views.flatMap((view) => pair(item, view).halves.map(({ src }) => `${clinic.url}${src}`)),
  );
  return [
    entry('', 1),
    entry('/services', 0.9),
    entry('/consultation', 0.9),
    entry('/about-us', 0.8),
    entry('/proof-gallery', 0.8, proofImages),
    entry('/faq', 0.7),
    ...procedures.map(({ slug }) => entry(`/procedures/${slug}`, 0.7)),
  ];
}
