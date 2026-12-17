import Link from 'next/link';
import { care } from '@/content/philosophy';
import { DoctorProfiles } from '@/features/doctors/DoctorProfiles';

export function Doctors() {
  return (
    <section id="doctors" className="bg-plaster gutter section" aria-labelledby="doctors-title">
      <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-5">
        <h2 id="doctors-title" className="max-w-[13em] font-display text-heading">
          A quieter standard of care, led by surgical judgment.
        </h2>
        <Link href="/about-us" className="text-link lg:pb-2">
          About the clinic
        </Link>
      </div>
      <div className="mt-12 lg:mt-20">
        <DoctorProfiles />
      </div>
      <h2 className="sr-only">How we care for you</h2>
      <ol className="mt-20 grid gap-x-[clamp(1.5rem,5vw,6rem)] gap-y-9 border-t border-line pt-12 lg:mt-32 lg:grid-cols-3 lg:pt-16">
        {care.map(({ title, text }) => (
          <li key={title}>
            <h3 className="font-display text-title">{title}</h3>
            <p className="mt-3 max-w-[24em] text-soft">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
