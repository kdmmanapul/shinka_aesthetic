import Link from 'next/link';
import { care } from '@/content/philosophy';
import { DoctorProfiles } from '@/features/doctors/DoctorProfiles';

export function Doctors() {
  return (
    <section id="doctors" data-tone="light" className="bg-chalk" aria-label="Our doctors">
      <DoctorProfiles />
      <div className="gutter pt-10 pb-24 lg:pt-14 lg:pb-36">
        <Link className="text-link" href="/about-us#doctors">
          Read more about our doctors
        </Link>
        <h2 className="sr-only">How we care for you</h2>
        <ol className="mt-16 grid gap-y-9 lg:mt-28 lg:grid-cols-3 lg:gap-x-12">
          {care.map(({ title, text }) => (
            <li key={title}>
              <h3 className="font-display text-title">{title}</h3>
              <p className="mt-3 max-w-[22em] text-soft">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
