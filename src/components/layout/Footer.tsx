import Link from 'next/link';
import { WORDMARK } from '@/components/logo-paths';
import { clinic } from '@/content/clinic';
import { PORTRAIT_NOTE } from '@/content/procedures';

const SOCIAL = [
  { href: clinic.links.facebook, label: 'Facebook' },
  { href: clinic.links.instagram, label: 'Instagram' },
  { href: clinic.links.tiktok, label: 'TikTok' },
] as const;

/** The name in full width. As the page ends, its bands slide into register one last time. */
function BigName() {
  return (
    <svg viewBox={WORDMARK.viewBox} className="big-name" aria-hidden="true">
      <defs>
        <path id="big-name" fill="currentColor" fillRule="evenodd" d={WORDMARK.path} />
      </defs>
      {[0, 1, 2, 3, 4].map((band) => (
        <svg key={band} viewBox={`0 ${band * 73.6} 2448 73.9`} y={band * 73.6} width="2448" height="73.9">
          <use href="#big-name" className="big-name-band" />
        </svg>
      ))}
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="flex flex-wrap items-baseline justify-between gap-x-12 gap-y-4">
        <nav aria-label="Footer" className="flex flex-wrap gap-x-7 gap-y-2">
          <Link className="text-link" href="/services">
            All procedures
          </Link>
          <Link className="text-link" href="/about-us">
            About
          </Link>
          {SOCIAL.map(({ href, label }) => (
            <a key={href} className="text-link" href={href} rel="noreferrer" target="_blank">
              {label}
            </a>
          ))}
        </nav>
        <p>
          © {new Date().getFullYear()} {clinic.legalLine}. {PORTRAIT_NOTE}
        </p>
      </div>
      <BigName />
    </footer>
  );
}
