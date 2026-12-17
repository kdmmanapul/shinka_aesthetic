import Link from 'next/link';
import { ContactList } from '@/components/ContactList';
import { clinic } from '@/content/clinic';
import { PORTRAIT_NOTE } from '@/content/procedures';
import { Mark, Wordmark } from './Logo';
import { MAIN } from './nav';

const SOCIAL = [
  { href: clinic.links.facebook, label: 'Facebook' },
  { href: clinic.links.instagram, label: 'Instagram' },
  { href: clinic.links.tiktok, label: 'TikTok' },
] as const;

export function Footer() {
  return (
    <footer className="bg-umber gutter pt-16 pb-8 text-white lg:pt-20">
      <ContactList className="sm:grid-cols-2 lg:grid-cols-[1.5fr_1.2fr_1fr_0.7fr]" />

      <div className="mt-16 grid items-end gap-x-12 gap-y-10 border-t border-white/20 pt-10 lg:mt-24 lg:grid-cols-[auto_1fr] lg:pt-12">
        <Link href="/" className="flex items-center gap-5">
          <span className="sr-only">SHINKA, back to the start.</span>
          <Mark className="h-20 w-auto text-brass lg:h-24" />
          <span>
            <Wordmark className="h-5 w-auto lg:h-6" />
            <span className="mt-3 block text-small text-white/75">
              Cosmetic Surgery
              <br />
              and Aesthetic Medicine
            </span>
          </span>
        </Link>
        <nav aria-label="Footer" className="lg:justify-self-end">
          <ul className="flex flex-wrap gap-x-8 gap-y-1 lg:justify-end">
            {MAIN.map(({ href, label }) => (
              <li key={href}>
                <Link className="footer-link" href={href}>
                  {label}
                </Link>
              </li>
            ))}
            {SOCIAL.map(({ href, label }) => (
              <li key={href}>
                <a className="footer-link" href={href} rel="noreferrer" target="_blank">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <p className="mt-12 text-small text-white/65 lg:mt-16">
        © {new Date().getFullYear()} {clinic.legalLine}. {PORTRAIT_NOTE}
      </p>
    </footer>
  );
}
