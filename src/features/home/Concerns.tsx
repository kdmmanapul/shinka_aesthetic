'use client';

import Link from 'next/link';
import { type CSSProperties, type KeyboardEvent, useRef, useState } from 'react';
import { InRegister } from '@/components/motion/InRegister';
import { Cutout } from '@/components/portrait/Cutout';
import { CONCERN, type Picture, SPOT } from '@/content/portraits';
import { type ConcernId, concerns, groups, type Place, proceduresIn } from '@/content/procedures';
import { useInView } from '@/lib/use-in-view';

const BANDS = [0, 1, 2, 3, 4];
/** The last one, the legs, belongs to the veins treated under Hair, scalp, and vascular. */
const PICTURES = [...concerns.map(({ id }) => CONCERN[id]), { picture: 'legs', paper: 'mist' }] as const;

/** Choosing a concern changes the picture band by band. Pointing at a procedure brings its place closer. */
export function Concerns() {
  const root = useRef<HTMLElement>(null);
  const near = useInView(root, '60% 0px');
  const [active, setActive] = useState<ConcernId>('face');
  const [place, setPlace] = useState<Place | null>(null);
  const [[picture, last], setPictures] = useState<[Picture, Picture | null]>(['profile', null]);
  const tabs = useRef<Partial<Record<ConcernId, HTMLButtonElement>>>({});

  const show = (next: Picture) =>
    setPictures(([now, before]) => (now === next ? [now, before] : [next, now]));

  const choose = (id: ConcernId) => {
    setActive(id);
    setPlace(null);
    show(CONCERN[id].picture);
  };

  const point = (next: Place | null) => {
    setPlace(next);
    show(next === 'legs' ? 'legs' : CONCERN[active].picture);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const index = concerns.findIndex(({ id }) => id === active);
    const moves: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: concerns.length - 1,
    };
    const move = moves[event.key];
    if (move === undefined) return;
    event.preventDefault();
    const next = concerns[(move + concerns.length) % concerns.length];
    if (!next) return;
    choose(next.id);
    tabs.current[next.id]?.focus();
  };

  const spot = place ? SPOT[place] : undefined;

  return (
    <section
      ref={root}
      id="procedures"
      data-tone="light"
      data-picture={picture}
      data-place={place ?? undefined}
      className={`concerns paper-${CONCERN[active].paper}`}
    >
      <div className="concern-stage" aria-hidden="true">
        {BANDS.map((band) => (
          <div
            key={band}
            className="band"
            style={
              {
                '--from': `${band * 20}cqh`,
                '--to': `${band * 20 + 20}cqh`,
                '--band': band,
              } as CSSProperties
            }
          >
            {PICTURES.map(({ picture: name, paper }) => {
              const close = spot?.on === name ? spot : undefined;
              return (
                <div
                  key={name}
                  className={`slide paper-${paper}`}
                  data-state={name === picture ? 'shown' : name === last ? 'gone' : 'waiting'}
                >
                  <div className="sheet">
                    <div className={`figure figure-${name}`}>
                      <Cutout
                        name={name}
                        eager={near}
                        sizes="(min-width: 1024px) 90vw, 130vw"
                        className="concern-picture"
                        style={
                          close && {
                            transform: `scale(${close.zoom})`,
                            transformOrigin: `${close.x * 100}% ${close.y * 100}%`,
                          }
                        }
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div className="concern-copy gutter">
        <InRegister className="max-w-[9.5em] font-display text-heading">
          Choose what you want to improve.
        </InRegister>

        <div
          role="tablist"
          aria-label="Concerns"
          onKeyDown={onKeyDown}
          className="mt-6 flex flex-wrap gap-x-[3.4vw] font-display text-[clamp(1.15rem,5.2vw,1.9rem)] beside:mt-9 beside:gap-x-7 beside:text-title"
        >
          {concerns.map(({ id, name }) => (
            <button
              key={id}
              ref={(element) => {
                if (element) tabs.current[id] = element;
              }}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-selected={active === id}
              aria-controls={`panel-${id}`}
              tabIndex={active === id ? 0 : -1}
              onClick={() => choose(id)}
              className="concern-tab"
            >
              {name}
            </button>
          ))}
        </div>
        {concerns.map(({ id }) => (
          <div
            key={id}
            role="tabpanel"
            id={`panel-${id}`}
            aria-labelledby={`tab-${id}`}
            hidden={active !== id}
            className="mt-6 beside:mt-8 beside:min-h-[23rem]"
            onPointerLeave={() => point(null)}
          >
            <div className="grid gap-x-9 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
              {groups
                .filter((group) => group.concern === id)
                .map((group) => (
                  <div key={group.id}>
                    <h3 className="mb-2 text-soft">{group.title}</h3>
                    <ul>
                      {proceduresIn(group.id).map((procedure) => (
                        <li key={procedure.slug}>
                          <Link
                            href={`/procedures/${procedure.slug}`}
                            className="procedure-link"
                            onPointerEnter={() => point(procedure.place)}
                            onFocus={() => point(procedure.place)}
                            onBlur={() => point(null)}
                          >
                            {procedure.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
            </div>
          </div>
        ))}
        <p className="mt-8 max-w-[30em]">
          Not sure where to start?{' '}
          <Link className="text-link" href="/consultation">
            Tell us your concern
          </Link>{' '}
          and we’ll guide the right plan.
        </p>
      </div>
    </section>
  );
}
