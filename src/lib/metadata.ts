import type { Metadata } from 'next';
import { clinic } from '@/content/clinic';

export const SITE_TITLE = 'SHINKA | Cosmetic Surgery Clinic in Aseana City, Parañaque';
export const SITE_DESCRIPTION =
  'SHINKA is a cosmetic surgery and aesthetic clinic in Aseana City, Parañaque, Metro Manila. See the procedures, meet the doctors and request a consultation.';

interface PageMetadataInput {
  title: string;
  description: string;
  /** Path of the page, such as '/services'. */
  path: string;
}

/**
 * A page's openGraph replaces the layout's rather than merging with it, so site name,
 * locale, type and image are repeated here. The title is the short one; the layout's
 * template adds the brand.
 */
export function pageMetadata({ title, description, path }: PageMetadataInput): Metadata {
  const isHome = path === '/';
  return {
    // The home page carries the full site title; other pages get the layout's template.
    title: isHome ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: clinic.legalLine,
      locale: 'en_PH',
      title: isHome ? title : `${title} | SHINKA`,
      description,
      url: path,
      images: [
        {
          url: '/assets/images/og.jpg',
          width: 1200,
          height: 630,
          alt: 'An illustrated woman in a bright room, beside the words “We don’t change who you are.”',
        },
      ],
    },
  };
}
