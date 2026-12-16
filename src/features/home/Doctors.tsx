import Link from 'next/link';
import { care } from '@/content/philosophy';
import { DoctorProfiles } from '@/features/doctors/DoctorProfiles';

export function Doctors() {
  return (
    <section
      id="doctors"
      data-tone="light"
      className="ground [--ground:var(--color-gofun)]"
      aria-label="Our doctors"
    >
      <div className="ground-edge [--ground:#f8f4ec]" aria-hidden="true" />
      <DoctorProfiles
        after={
          <p className="mt-7">
            <Link className="text-link font-medium" href="/about-us#doctors">
              Read more about our doctors
            </Link>
          </p>
        }
      />
      <div className="gutter pb-32 lg:pb-52">
        <h2 className="sr-only">How we care for you</h2>
        <ol className="grid gap-y-8 border-t border-sumi/25 pt-8 lg:grid-cols-3 lg:gap-x-12">
          {care.map(({ title, text }) => (
            <li key={title}>
              <h3 className="font-mincho text-title">{title}</h3>
              <p className="mt-2 max-w-[24em] text-nibi">{text}</p>
            </li>
          ))}
        </ol>
      </div>
      <div className="ground-edge ground-edge-bottom" aria-hidden="true" />
    </section>
  );
}
