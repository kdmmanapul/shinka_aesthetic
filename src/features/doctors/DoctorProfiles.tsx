import Image from 'next/image';
import { doctors } from '@/content/doctors';

/** Both doctors in their own photographs, which are never retouched or cut out. */
export function DoctorProfiles({ detailed = false }: { detailed?: boolean }) {
  return (
    <div className="grid gap-x-[clamp(1.5rem,5vw,6rem)] gap-y-16 lg:grid-cols-12">
      {doctors.map((doctor, index) => (
        <article
          key={doctor.id}
          id={doctor.id}
          className={index === 0 ? 'lg:col-span-7' : 'lg:col-span-5 lg:pt-[12vw]'}
        >
          <div className={`photo ${index === 0 ? 'aspect-[6/5]' : 'aspect-square'}`}>
            <Image
              src={doctor.image}
              alt={doctor.alt}
              width={doctor.width}
              height={doctor.height}
              sizes={index === 0 ? '(min-width: 1024px) 52vw, 92vw' : '(min-width: 1024px) 36vw, 92vw'}
              className="object-top"
            />
          </div>
          <h3 className="mt-7 max-w-[14em] font-display text-title">{doctor.name}</h3>
          <p className="mt-2">
            {doctor.credentials}. {doctor.role}.
          </p>
          <p className="mt-4 max-w-[36em] text-soft">{doctor.bio}</p>
          {detailed ? (
            <ul className="mt-7 max-w-[36em]">
              {doctor.facts.map((fact) => (
                <li key={fact} className="index-row py-3">
                  {fact}
                </li>
              ))}
            </ul>
          ) : null}
        </article>
      ))}
    </div>
  );
}
