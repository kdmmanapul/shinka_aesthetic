'use client';

import Link from 'next/link';
import { type KeyboardEvent, useEffect, useRef, useState } from 'react';
import { type ConcernId, concerns, groups, type Procedure, proceduresIn } from '@/content/procedures';
import { sand } from '@/experience/sand/director';
import { Clearing, SandSection, SceneMark } from '@/experience/sand/SandSection';
import { type PatternName } from '@/experience/sand/state';

const PATTERNS: Record<ConcernId, PatternName> = {
  face: 'face',
  body: 'body',
  skin: 'skin',
  hair: 'hair',
  wellness: 'waves',
};

/** Choosing a concern re-rakes the sand. Pointing at a procedure marks its place on the face. */
export function Concerns() {
  const [active, setActive] = useState<ConcernId>('face');
  const section = useRef<HTMLDivElement>(null);
  const tabs = useRef<Partial<Record<ConcernId, HTMLButtonElement>>>({});

  // The pattern belongs to this section only: hand the sand back on the way out.
  useEffect(() => {
    const element = section.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => sand.overridePattern(entry?.isIntersecting && active !== 'face' ? PATTERNS[active] : null),
      { rootMargin: '-45% 0px -45% 0px' },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      sand.overridePattern(null);
    };
  }, [active]);

  const choose = (id: ConcernId) => {
    sand.touch(null);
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

  const point = (procedure: Procedure) => {
    if (procedure.area) sand.touch(procedure.area);
  };

  return (
    <SandSection still="concerns" id="procedures">
      <div ref={section} className="relative">
        <SceneMark scene="concerns" at="0" />
        <SceneMark scene="concerns" at="calc(100% - 100svh)" />
        <div className="flex min-h-svh flex-col justify-end gutter pt-[62svh] lg:justify-center lg:pt-28 lg:pb-56">
          <Clearing className="w-full lg:w-[62%]">
            <h2 className="max-w-[12em] font-mincho text-heading">Choose what you want to improve.</h2>

            <div className="concern-lists">
              <div className="ground-edge lg:hidden" aria-hidden="true" />
              <div
                role="tablist"
                aria-label="Concerns"
                onKeyDown={onKeyDown}
                className="mb-5 flex flex-wrap gap-x-[3.8vw] font-mincho text-[clamp(1.1rem,5.4vw,1.9rem)] lg:mt-9 lg:mb-0 lg:gap-x-7 lg:text-title"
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
                  className="lg:mt-7 lg:min-h-[21rem]"
                  onPointerLeave={() => sand.touch(null)}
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
                                  onPointerEnter={() => point(procedure)}
                                  onFocus={() => point(procedure)}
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
            </div>
          </Clearing>
        </div>
      </div>
    </SandSection>
  );
}
