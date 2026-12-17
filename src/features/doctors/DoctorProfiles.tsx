import Image from 'next/image';
import { InRegister } from '@/components/motion/InRegister';
import { doctors } from '@/content/doctors';

/** Both doctors side by side, in their own photographs. Uncut: these are real people. */
export function DoctorProfiles({ detailed = false }: { detailed?: boolean }) {
  return (
    <div className="grid lg:grid-cols-2">
      {doctors.map((doctor) => (
        <article key={doctor.id} id={doctor.id} className="max-lg:not-first:mt-20">
          <div className="aspect-square overflow-clip">
            <Image
              src={doctor.image}
              alt={doctor.alt}
              width={doctor.width}
              height={doctor.height}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="h-full w-full object-cover object-top"
            />
          </div>
          <div className="gutter pt-8 lg:pt-10">
            <InRegister className="max-w-[10em] font-display text-heading">{doctor.name}</InRegister>
            <p className="mt-5 max-w-[24em] text-lead">
              {doctor.credentials}. {doctor.role}.
            </p>
            <p className="mt-4 max-w-[33em] text-soft">{doctor.bio}</p>
            {detailed ? (
              <ul className="mt-7 max-w-[33em]">
                {doctor.facts.map((fact) => (
                  <li key={fact} className="index-row py-3">
                    {fact}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </article>
      ))}
    </div>
  );
}
