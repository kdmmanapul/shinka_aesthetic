'use client';

import Link from 'next/link';
import { type KeyboardEvent, useEffect, useRef, useState } from 'react';
import { type ConcernId, concerns, FIGURE_NOTE, groups, proceduresIn } from '@/content/procedures';
import { figure } from '@/experience/figure/director';
import { FigureSection, PoseMark } from '@/experience/figure/FigureSection';

/** Choosing a concern moves the camera to that part of the figure. Pointing at a procedure marks its place. */
export function Concerns() {
  const [active, setActive] = useState<ConcernId>('face');
  const tabs = useRef<Partial<Record<ConcernId, HTMLButtonElement>>>({});

  // A page that is left and entered again starts on the first tab.
  useEffect(() => () => figure.choose('face'), []);

  const choose = (id: ConcernId) => {
    if (id !== active) figure.choose(id);
    setActive(id);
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

  return (
    <FigureSection still={active} id="procedures">
      <div className="relative">
        <PoseMark pose="concerns" at="0" />
        <PoseMark pose="concerns" at="calc(100% - 100svh)" />
        <div className="flex min-h-svh flex-col justify-end gutter pt-[62svh] beside:justify-center beside:pt-28 beside:pb-56">
          <div className="figure-type w-full beside:w-[62%]">
            <h2 data-depart className="max-w-[12em] font-mincho text-heading">
              Choose what you want to improve.
            </h2>

            <div className="concern-lists">
              <div className="ground-edge beside:hidden" aria-hidden="true" />
              <div
                role="tablist"
                aria-label="Concerns"
                onKeyDown={onKeyDown}
                className="mb-5 flex flex-wrap gap-x-[3.8vw] font-mincho text-[clamp(1.1rem,5.4vw,1.9rem)] beside:mt-9 beside:mb-0 beside:gap-x-7 beside:text-title"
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
                    className="concern-tab pb-2"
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
                  className="beside:mt-7 beside:min-h-[21rem]"
                  onPointerLeave={() => figure.point(null)}
                >
                  <div className="grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
                    {groups
                      .filter((group) => group.concern === id)
                      .map((group) => (
                        <div key={group.id}>
                          <h3 className="mb-1.5 text-nibi">{group.title}</h3>
                          <ul>
                            {proceduresIn(group.id).map((procedure) => (
                              <li key={procedure.slug}>
                                <Link
                                  href={`/procedures/${procedure.slug}`}
                                  className="procedure-link font-medium"
                                  onPointerEnter={() => figure.point(procedure.place)}
                                  onFocus={() => figure.point(procedure.place)}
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
              <p className="mt-7">
                Not sure where to start?{' '}
                <Link className="text-link" href="/consultation">
                  Tell us your concern
                </Link>{' '}
                and we’ll guide the right plan.
              </p>
              <p className="mt-2 text-nibi">{FIGURE_NOTE}</p>
            </div>
          </div>
        </div>
      </div>
    </FigureSection>
  );
}
