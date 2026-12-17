'use client';

import Link from 'next/link';
import { useDeferredValue, useId, useState } from 'react';
import { Cutout } from '@/components/portrait/Cutout';
import { CONCERN, SPOT } from '@/content/portraits';
import { type GroupId, groups, type Procedure, proceduresIn } from '@/content/procedures';

const matches = (procedure: Procedure, query: string) =>
  `${procedure.name} ${procedure.description}`.toLowerCase().includes(query);

/** The picture of the concern, which moves closer to the place of the procedure pointed at. */
function Swatch({ group, procedure }: { group: (typeof groups)[number]; procedure: Procedure | null }) {
  const { picture: general, paper } = CONCERN[group.concern];
  const legs = procedure?.place === 'legs';
  const spot = procedure ? SPOT[procedure.place] : undefined;
  const close = spot?.on === general ? spot : undefined;
  return (
    <div className={`swatch paper-${paper}`} aria-hidden="true">
      {([general, 'legs'] as const).map((name) =>
        name === general || group.id === 'hair-scalp' ? (
          <div
            key={name}
            className={`figure figure-${name} swatch-picture`}
            data-shown={(name === 'legs') === legs || undefined}
          >
            <Cutout
              name={name}
              sizes="50vw"
              className="concern-picture"
              style={
                close && {
                  transform: `scale(${close.zoom})`,
                  transformOrigin: `${close.x * 100}% ${close.y * 100}%`,
                }
              }
            />
          </div>
        ) : null,
      )}
    </div>
  );
}

/** All 47 procedures on one page, with a filter that never hides them from search engines. */
export function ProcedureIndex() {
  const [text, setText] = useState('');
  const [pointed, setPointed] = useState<{ group: GroupId; procedure: Procedure } | null>(null);
  const query = useDeferredValue(text.trim().toLowerCase());
  const input = useId();
  const visible = groups
    .map((group) => ({
      ...group,
      items: proceduresIn(group.id).filter((item) => !query || matches(item, query)),
    }))
    .filter((group) => group.items.length > 0);
  const total = visible.reduce((sum, group) => sum + group.items.length, 0);

  return (
    <>
      <div className="field max-w-xl">
        <label htmlFor={input}>Find a procedure</label>
        <input
          id={input}
          type="search"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Nose, scars, lifting"
          autoComplete="off"
          className="text-lead"
        />
        <p className="text-soft" role="status">
          {query ? `${total} ${total === 1 ? 'procedure' : 'procedures'}` : ''}
        </p>
      </div>

      <div className="mt-10 lg:mt-16">
        {visible.map((group) => (
          <section
            key={group.id}
            id={group.id}
            aria-labelledby={`${group.id}-title`}
            className="grid scroll-mt-24 gap-x-12 gap-y-6 py-10 lg:grid-cols-12 lg:py-16"
          >
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-24">
                <h2 id={`${group.id}-title`} className="max-w-[11em] font-display text-title">
                  {group.title}
                </h2>
                <div className="mt-6 max-lg:hidden">
                  <Swatch group={group} procedure={pointed?.group === group.id ? pointed.procedure : null} />
                </div>
              </div>
            </div>
            <ul className="lg:col-span-8" onPointerLeave={() => setPointed(null)}>
              {group.items.map((procedure) => (
                <li key={procedure.slug} className="index-row">
                  <Link
                    href={`/procedures/${procedure.slug}`}
                    onPointerEnter={() => setPointed({ group: group.id, procedure })}
                    onFocus={() => setPointed({ group: group.id, procedure })}
                    className="grid gap-x-8 gap-y-1 py-4 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] sm:items-baseline"
                  >
                    <span className="font-display text-[1.6rem] leading-snug">{procedure.name}</span>
                    <span className="text-soft">{procedure.description}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {total === 0 ? (
          <p className="border-t border-ink/20 py-12 text-lead">
            Nothing matches “{text}”.{' '}
            <Link className="text-link" href="/consultation">
              Describe your concern
            </Link>{' '}
            and the clinic will tell you what may suit it.
          </p>
        ) : null}
      </div>
    </>
  );
}
