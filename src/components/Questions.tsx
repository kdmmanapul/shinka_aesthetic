import Link from 'next/link';
import type { Question } from '@/content/faq';

interface Item extends Question {
  points?: readonly string[];
}

/** Questions that open one by one. The answers are in the page from the start, for search and for readers without scripts. */
export function Questions({ items }: { items: readonly Item[] }) {
  return (
    <div className="questions">
      {items.map(({ question, answer, points, link }) => (
        <details key={question}>
          <summary>
            <h3 className="font-medium">{question}</h3>
          </summary>
          <div className="max-w-[42em] pb-6">
            <p>{answer}</p>
            {points ? (
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            ) : null}
            {link ? (
              <p className="mt-3">
                <Link className="text-link font-medium" href={link.href}>
                  {link.label}
                </Link>
              </p>
            ) : null}
          </div>
        </details>
      ))}
    </div>
  );
}
