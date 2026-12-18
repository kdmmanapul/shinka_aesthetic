import Link from 'next/link';
import { clinic } from '@/content/clinic';

const SOCIAL = [
  { href: clinic.links.facebook, label: 'Facebook' },
  { href: clinic.links.instagram, label: 'Instagram' },
  { href: clinic.links.tiktok, label: 'TikTok' },
] as const;

export function Footer({ className = '' }: { className?: string }) {
  return (
    <footer className={`site-footer ${className}`}>
      <p>
        © {new Date().getFullYear()} {clinic.legalLine}
      </p>
      <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
        <Link className="text-link" href="/services">
          All procedures
        </Link>
        <Link className="text-link" href="/proof-gallery">
          Proof gallery
        </Link>
        <Link className="text-link" href="/faq">
          Questions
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
    </footer>
  );
}
