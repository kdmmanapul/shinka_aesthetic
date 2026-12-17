'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useDeferredValue, useId, useState } from 'react';
import { photo, type Picture } from '@/content/pictures';
import { concerns, type GroupId, groups, type Procedure, proceduresIn } from '@/content/procedures';

const matches = (procedure: Procedure, query: string) =>
  `${procedure.name} ${procedure.description}`.toLowerCase().includes(query);

/** One photograph where each concern begins. */
const CHAPTER: Partial<Record<GroupId, Picture>> = {
  'facial-shape': 'front',
  'body-contouring': 'body',
  laser: 'skin',
  'hair-scalp': 'hair',
  wellness: 'wellness',
};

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
      <div className="index-tools">
        <div className="field">
          <label htmlFor={input}>Find a procedure</label>
          <input
            id={input}
            type="search"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Nose, scars, lifting"
            autoComplete="off"
          />
          <p className="sr-only" role="status">
            {query ? `${total} ${total === 1 ? 'procedure' : 'procedures'}` : ''}
          </p>
        </div>
        <nav aria-label="Concerns">
          <ul className="flex flex-wrap gap-x-7 gap-y-1 lg:gap-x-9">
            {concerns.map(({ id, name }) => (
              <li key={id}>
                <a
                  href={`#${groups.find((group) => group.concern === id)!.id}`}
                  className="nav-link inline-block"
                  onClick={() => setText('')}
                >
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {visible.map((group) => (
        <section
          key={group.id}
          id={group.id}
          aria-labelledby={`${group.id}-title`}
          className="index-group grid gap-x-12 gap-y-6 pt-16 lg:grid-cols-12 lg:pt-28"
        >
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-[calc(var(--header)+2rem)]">
              <h2 id={`${group.id}-title`} className="max-w-[11em] font-display text-title lg:text-[2.2rem]">
                {group.title}
              </h2>
              {CHAPTER[group.id] && !query ? (
                <div className="photo mt-7 aspect-[4/5] w-full max-w-[17rem] max-lg:hidden">
                  <Image src={photo(CHAPTER[group.id]!)} alt="" fill sizes="18vw" quality={82} />
                </div>
              ) : null}
            </div>
          </div>
          <ul className="lg:col-span-8">
            {group.items.map((procedure) => (
              <li key={procedure.slug} className="index-row">
                <Link
                  href={`/procedures/${procedure.slug}`}
                  className="grid gap-x-10 gap-y-1.5 py-5 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] sm:items-baseline"
                >
                  <span className="font-display text-[1.45rem] leading-snug">
                    <span className="row-title">{procedure.name}</span>
                  </span>
                  <span className="text-soft">{procedure.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {total === 0 ? (
        <p className="py-20 text-lead">
          Nothing matches “{text}”.{' '}
          <Link className="text-link" href="/consultation">
            Describe your concern
          </Link>{' '}
          and the clinic will tell you what may suit it.
        </p>
      ) : null}
    </>
  );
}
