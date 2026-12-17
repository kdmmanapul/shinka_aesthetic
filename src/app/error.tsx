'use client';

import { clinic } from '@/content/clinic';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="flex min-h-[75svh] flex-col justify-center gutter py-20">
      <h1 className="font-display text-heading">This page did not load.</h1>
      <p className="mt-5 max-w-[26em] text-lead">
        Try again, or call the clinic at{' '}
        <a className="text-link" href={`tel:${clinic.phone.e164}`}>
          {clinic.phone.display}
        </a>
        .
      </p>
      <button type="button" onClick={reset} className="button mt-8 self-start">
        Try again
      </button>
    </section>
  );
}
