'use client';

import Link from 'next/link';
import { useDeferredValue, useId, useState } from 'react';
import { groups, type Procedure, proceduresIn } from '@/content/procedures';

const matches = (procedure: Procedure, query: string) =>
  `${procedure.name} ${procedure.description}`.toLowerCase().includes(query);

/** All 47 procedures on one page, with a filter that never hides them from search engines. */
export function ProcedureIndex() {
  const [text, setText] = useState('');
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
        <p className="text-nibi" role="status">
          {query ? `${total} ${total === 1 ? 'procedure' : 'procedures'}` : ''}
        </p>
      </div>

      <div className="mt-10 lg:mt-16">
        {visible.map((group) => (
          <section
            key={group.id}
            id={group.id}
            aria-labelledby={`${group.id}-title`}
            className="grid scroll-mt-24 gap-y-5 border-t border-sumi/20 py-10 lg:grid-cols-12 lg:gap-x-12 lg:py-14"
          >
            <h2 id={`${group.id}-title`} className="font-mincho text-title lg:col-span-4">
              {group.title}
            </h2>
            <ul className="lg:col-span-8">
              {group.items.map((procedure) => (
                <li key={procedure.slug} className="index-row">
                  <Link
                    href={`/procedures/${procedure.slug}`}
                    className="grid gap-x-8 gap-y-1 py-4 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] sm:items-baseline"
                  >
                    <span className="font-mincho text-[1.45rem] leading-snug">{procedure.name}</span>
                    <span className="text-nibi">{procedure.description}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {total === 0 ? (
          <p className="border-t border-sumi/20 py-12 text-lead">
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
