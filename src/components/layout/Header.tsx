'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { Cutout } from '@/components/portrait/Cutout';
import { clinic } from '@/content/clinic';
import { PAPER_OF, type Person } from '@/content/portraits';
import { useTone } from '@/lib/use-tone';
import { OpenNow } from './OpenNow';
import { Mark, Wordmark } from './Logo';

const DIRECT = [
  { href: '/services', label: 'Procedures' },
  { href: '/about-us', label: 'About and doctors' },
] as const;

/** Five bands, cut where the opening of the home page is cut. Each belongs to somebody else. */
const MENU = [
  { href: '/services', label: 'Procedures', person: 'curls', from: 0, to: 28.5 },
  { href: '/#results', label: 'Results', person: 'glasses', from: 28.5, to: 44.1 },
  { href: '/about-us', label: 'About and doctors', person: 'man', from: 44.1, to: 53.1 },
  { href: '/#visit', label: 'Visit', person: 'elder', from: 53.1, to: 72.8 },
  { href: '/consultation', label: 'Book a consultation', person: 'lead', from: 72.8, to: 100 },
] as const satisfies readonly { href: string; label: string; person: Person; from: number; to: number }[];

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

/** At rest the bands are five people. Pointing at one brings every band to that person. */
function Menu({ onLeave, opened }: { onLeave: () => void; opened: boolean }) {
  const [[who, last], setWho] = useState<[Person | null, Person | null]>([null, null]);
  const point = (next: Person | null) =>
    setWho(([now, before]) => (now === next ? [now, before] : [next, now]));
  return (
    <>
      <nav aria-label="Menu" className="menu-stage" onPointerLeave={() => point(null)}>
        {MENU.map(({ href, label, person, from, to }, band) => (
          <Link
            key={href}
            href={href}
            onClick={onLeave}
            onPointerEnter={({ pointerType }) => pointerType === 'mouse' && point(person)}
            onFocus={({ target }) => target.matches(':focus-visible') && point(person)}
            onBlur={() => point(null)}
            className={`band menu-band paper-${PAPER_OF[person]}`}
            style={{ '--from': `${from}cqh`, '--to': `${to}cqh`, '--band': band } as CSSProperties}
          >
            {opened
              ? MENU.map(({ person: name }) => (
                  <span
                    key={name}
                    className={`slide paper-${PAPER_OF[name]}`}
                    data-state={
                      name === (who ?? person) ? 'shown' : name === (last ?? person) ? 'gone' : 'waiting'
                    }
                    aria-hidden="true"
                  >
                    <span className="sheet">
                      <span className="figure figure-beside">
                        <Cutout name={name} eager sizes="(min-aspect-ratio: 6/5) 140vh, 80vh" />
                      </span>
                    </span>
                  </span>
                ))
              : null}
            <span className="menu-label">{label}</span>
          </Link>
        ))}
      </nav>
      <p className="menu-foot gutter">
        <span>{clinic.hours.display}</span>
        <span className="max-sm:hidden">
          <OpenNow />
        </span>
        <a className="text-link" href={`tel:${clinic.phone.e164}`}>
          {clinic.phone.display}
        </a>
      </p>
    </>
  );
}

export function Header() {
  const tone = useTone('-44px 0px -95% 0px');
  const place = useRetreat();
  const pathname = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);
  const close = () => menu.current?.close();

  useEffect(() => {
    menu.current?.close();
  }, [pathname]);

  return (
    <header data-header-tone={tone} data-place={place} className="site-header">
      <Link href="/" className="flex items-center gap-3 sm:gap-4" aria-label="SHINKA, home">
        <Mark className="h-11 w-auto sm:h-12" />
        <Wordmark className="h-[13px] w-auto sm:h-[15px]" />
      </Link>

      {/* On the left, because the people on these pages stand in the middle or on the right. */}
      <div className="flex flex-1 items-center gap-2 max-lg:justify-end lg:ml-12 lg:gap-7">
        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {DIRECT.map(({ href, label }) => (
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
        <button
          type="button"
          className="nav-link px-3 lg:px-0"
          aria-haspopup="dialog"
          onPointerEnter={() => setOpened(true)}
          onClick={() => {
            setOpened(true);
            menu.current?.showModal();
          }}
        >
          Menu
        </button>
        <Link href="/consultation" className="button button-small lg:ml-auto">
          <span>
            Book<span className="max-sm:sr-only"> a consultation</span>
          </span>
        </Link>
      </div>

      <dialog ref={menu} className="menu" aria-label="Menu" data-lenis-prevent>
        <div className="menu-head gutter">
          <Mark className="h-11 w-auto sm:h-12" />
          <button type="button" className="button button-small" onClick={close}>
            Close
          </button>
        </div>
        <Menu onLeave={close} opened={opened} />
      </dialog>
    </header>
  );
}
