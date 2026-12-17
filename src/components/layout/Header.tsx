'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { clinic } from '@/content/clinic';
import { concerns, groups } from '@/content/procedures';
import { Mark, Wordmark } from './Logo';
import { MAIN } from './nav';
import { OpenNow } from './OpenNow';

function Home({ onClick }: { onClick?: () => void }) {
  return (
    <Link href="/" className="brand" aria-label="SHINKA, home" onClick={onClick}>
      <Mark className="h-[2.9rem] w-auto text-bronze lg:h-[3.4rem]" />
      <Wordmark className="h-[0.82rem] w-auto lg:h-[0.95rem]" />
    </Link>
  );
}

/** On small screens the whole menu is one calm page, with the ways to reach the clinic below. */
function Menu({ onLeave }: { onLeave: () => void }) {
  return (
    <div className="flex min-h-full flex-col gutter pt-6 pb-8">
      <nav aria-label="Menu">
        <ul>
          {MAIN.map(({ href, label }) => (
            <li key={href} className="border-t border-line first:border-0">
              <Link
                href={href}
                onClick={onLeave}
                className="block py-4 font-display text-[2.1rem] leading-tight"
              >
                {label}
              </Link>
              {label === 'Procedures' ? (
                <ul className="-mt-1 flex flex-wrap gap-x-6 pb-4">
                  {concerns.map(({ id, name }) => (
                    <li key={id}>
                      <Link
                        href={`/services#${groups.find((group) => group.concern === id)!.id}`}
                        onClick={onLeave}
                        className="inline-flex min-h-11 items-center text-soft"
                      >
                        {name}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-auto pt-10">
        <Link href="/consultation" onClick={onLeave} className="button w-full">
          Book a consultation
        </Link>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <a href={`tel:${clinic.phone.e164}`} className="button button-quiet">
            Call
          </a>
          <a href={clinic.links.whatsapp} target="_blank" rel="noreferrer" className="button button-quiet">
            WhatsApp
          </a>
        </div>
        <p className="mt-6 text-soft">
          {clinic.hours.display}
          <br />
          <OpenNow />
        </p>
      </div>
    </div>
  );
}

export function Header() {
  const pathname = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();

  useEffect(() => {
    menu.current?.close();
  }, [pathname]);

  return (
    <header className="site-header">
      <Home />
      <nav aria-label="Main" className="hidden items-center gap-9 lg:flex xl:gap-11">
        {MAIN.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className="nav-link"
            aria-current={pathname === href ? 'page' : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
      <div className="flex items-center justify-end gap-2 lg:gap-8">
        <a href={`tel:${clinic.phone.e164}`} className="nav-link hidden xl:block">
          {clinic.phone.display}
        </a>
        <Link href="/consultation" className="button button-small">
          <span>
            Book<span className="max-sm:sr-only"> a consultation</span>
          </span>
        </Link>
        <button
          type="button"
          className="nav-link -mr-3 px-3 lg:hidden"
          aria-haspopup="dialog"
          onClick={() => menu.current?.showModal()}
        >
          Menu
        </button>
      </div>

      <dialog ref={menu} className="menu" aria-label="Menu">
        <div className="site-header">
          <Home onClick={close} />
          <button type="button" className="nav-link -mr-3 px-3" onClick={close}>
            Close
          </button>
        </div>
        <Menu onLeave={close} />
      </dialog>
    </header>
  );
}
