import Image from 'next/image';
import { type ReactNode } from 'react';
import { LineReveal } from '@/components/motion/LineReveal';
import { RakeReveal } from '@/components/motion/RakeReveal';
import { type Doctor, doctors } from '@/content/doctors';

function Facts({ doctor }: { doctor: Doctor }) {
  return (
    <ul className="mt-6 max-w-[30em]">
      {doctor.facts.map((fact) => (
        <li key={fact} className="index-row py-2.5">
          {fact}
        </li>
      ))}
    </ul>
  );
}

/**
 * Both doctors, in their own photographs. The first portrait stands directly on
 * the page: the ground behind it continues the studio backdrop.
 */
export function DoctorProfiles({ detailed = false, after }: { detailed?: boolean; after?: ReactNode }) {
  const [lead, second] = doctors;
  return (
    <>
      <article id={lead.id} className="studio relative scroll-mt-0 overflow-clip">
        <div className="relative z-10 gutter pt-28 lg:absolute lg:inset-y-0 lg:left-0 lg:w-[46%] lg:pt-[clamp(6rem,10vw,11rem)] lg:pr-0">
          <LineReveal as="h2" className="font-mincho text-heading">
            {lead.name}
          </LineReveal>
          <p className="mt-5 max-w-[17em] text-lead">
            {lead.credentials}. {lead.role}.
          </p>
          <p className="mt-5 max-w-[25em]">{lead.bio}</p>
          <p className="mt-3 max-w-[25em]">Main area: {lead.focus.toLowerCase()}.</p>
        </div>
        <RakeReveal from="right" className="mt-6 ml-auto aspect-[2000/1700] lg:mt-0 lg:w-[68%]">
          <Image
            src={lead.image}
            alt={lead.alt}
            width={lead.width}
            height={lead.height}
            sizes="(min-width: 1024px) 68vw, 100vw"
            className="h-full w-full object-cover object-top"
          />
        </RakeReveal>
      </article>

      {detailed ? (
        <div className="gutter pt-14 lg:pt-20">
          <div className="grid gap-x-12 gap-y-4 lg:grid-cols-12">
            <h3 className="font-mincho text-title lg:col-span-5">Training and practice</h3>
            <div className="lg:col-span-6 lg:col-start-7 [&>ul]:mt-0">
              <Facts doctor={lead} />
            </div>
          </div>
        </div>
      ) : null}

      <article
        id={second.id}
        className="grid scroll-mt-0 gap-x-12 gap-y-10 gutter py-24 lg:grid-cols-12 lg:items-end lg:py-36"
      >
        <RakeReveal className="aspect-[4/4.6] lg:col-span-5">
          <Image
            src={second.image}
            alt={second.alt}
            width={second.width}
            height={second.height}
            sizes="(min-width: 1024px) 40vw, 92vw"
            className="h-full w-full object-cover object-[46%_50%]"
          />
        </RakeReveal>
        <div className="lg:col-span-6 lg:col-start-7">
          <LineReveal as="h2" className="max-w-[9em] font-mincho text-heading">
            {second.name}
          </LineReveal>
          <p className="mt-5 max-w-[24em] text-lead">
            {second.credentials}. {second.role}.
          </p>
          <p className="mt-5 max-w-[29em]">{second.bio}</p>
          <p className="mt-3 max-w-[29em]">Main areas: {second.focus.toLowerCase()}.</p>
          {detailed ? <Facts doctor={second} /> : null}
          {after}
        </div>
      </article>
    </>
  );
}
