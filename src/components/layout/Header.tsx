'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useSection } from '@/lib/use-section';
import { clinic } from '@/content/clinic';
import { SoundToggle } from '@/experience/sound/SoundToggle';
import { Mark, Wordmark } from './Logo';

const LINKS = [
  { href: '/services', label: 'Procedures' },
  { href: '/#results', label: 'Results' },
  { href: '/about-us', label: 'About and doctors' },
  { href: '/#visit', label: 'Visit' },
] as const;

/** Steps aside while the visitor reads on, and returns when they scroll back. */
function useRetreat() {
  const [place, setPlace] = useState<'top' | 'away' | 'back'>('top');
  useEffect(() => {
    let last = 0;
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 80) setPlace('top');
      else if (y > last + 6) setPlace('away');
      else if (y < last - 6) setPlace('back');
      else return;
      last = y;
    };
    // A page can open part-way down, from a link or the back button.
    if (window.scrollY >= 80) last = window.scrollY + 7;
    const first = requestAnimationFrame(onScroll);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);
  return place;
}

export function Header() {
  const { tone } = useSection('-44px 0px -95% 0px');
  const place = useRetreat();
  const pathname = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();

  useEffect(() => {
    menu.current?.close();
  }, [pathname]);

  return (
    <header data-header-tone={tone} data-place={place} className="site-header">
      <Link href="/" className="flex items-center gap-3 sm:gap-4" aria-label="SHINKA, home">
        <Mark className="header-mark h-11 w-auto sm:h-12" />
        <Wordmark className="h-[13px] w-auto sm:h-[15px]" />
      </Link>

      <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
        {LINKS.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className="nav-link"
            aria-current={pathname === href ? 'page' : undefined}
          >
            {label}
          </Link>
        ))}
        <SoundToggle />
        <Link href="/consultation" className="button button-small">
          Book a consultation
        </Link>
      </nav>

      <div className="flex items-center gap-1 lg:hidden">
        <Link href="/consultation" className="button button-small">
          Book
        </Link>
        <button
          type="button"
          className="menu-button"
          aria-haspopup="dialog"
          onClick={() => menu.current?.showModal()}
        >
          Menu
        </button>
      </div>

      <dialog ref={menu} className="menu" aria-label="Menu" data-lenis-prevent>
        <div className="flex min-h-full flex-col justify-between gap-10 px-5 py-4 sm:px-8">
          <div className="flex items-center justify-between">
            <Mark className="h-11 w-auto text-kincha" />
            <button type="button" className="menu-button" onClick={close}>
              Close
            </button>
          </div>
          <nav aria-label="Menu" className="flex flex-col">
            {LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={close}
                className="border-b border-sumi/15 py-4 font-mincho text-[2.1rem] leading-tight"
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="space-y-6 pb-4">
            <SoundToggle />
            <Link href="/consultation" onClick={close} className="button w-full">
              Book a consultation
            </Link>
            <p className="leading-relaxed text-nibi">
              {clinic.hours.display}
              <br />
              <a className="text-link" href={`tel:${clinic.phone.e164}`}>
                {clinic.phone.display}
              </a>
            </p>
          </div>
        </div>
      </dialog>
    </header>
  );
}
