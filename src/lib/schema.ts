import { existsSync } from 'node:fs';
import path from 'node:path';
import { clinic, CONTENT_DATE } from '@/content/clinic';
import { doctors } from '@/content/doctors';
import { knowledge as knowledgeBySlug, type Knowledge } from '@/content/knowledge';
import { pair, proofCases, type ProofCase } from '@/content/proof';
import { getGroup, getProcedure, OTHER_NAMES, type Procedure, procedures } from '@/content/procedures';

const CONTEXT = 'https://schema.org';
const CLINIC_ID = `${clinic.url}/#clinic`;
const WEBSITE_ID = `${clinic.url}/#website`;
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const time = (hour: number) => `${String(hour).padStart(2, '0')}:00`;
const absolute = (target: string) => (target.startsWith('http') ? target : `${clinic.url}${target}`);

/** Procedures that are certainly surgery, and the one that is certainly non-invasive. */
const SURGICAL = new Set([
  'rhinoplasty',
  'blepharoplasty',
  'liposuction',
  'tummy-tuck',
  'breast-augmentation',
  'breast-lift',
  'facelift',
  'brow-lift',
  'ear-surgery',
  'hair-transplant',
  'buccal-fat-removal',
  'arm-tuck',
]);
const NONINVASIVE = new Set(['ipl-hair-removal']);

const BODY_LOCATION: Record<string, string> = {
  rhinoplasty: 'Nose',
  'alar-plasty': 'Nose',
  'tip-plasty': 'Nose',
  'cartilage-noselift': 'Nose',
  blepharoplasty: 'Eyelids',
  'ear-surgery': 'Ears',
  'chin-augmentation': 'Chin',
  'jaw-contouring': 'Jaw',
  'cheek-contouring': 'Cheeks',
  'buccal-fat-removal': 'Cheeks',
  'forehead-reduction': 'Forehead',
  'brow-lift': 'Brow',
  'tummy-tuck': 'Abdomen',
  'breast-augmentation': 'Breast',
  'breast-lift': 'Breast',
  'arm-tuck': 'Arms',
  'hair-transplant': 'Scalp',
};

const stillExists = (place: string) =>
  existsSync(path.join(process.cwd(), 'public/assets/images/stills', `figure-at-${place}.avif`));

export function clinicSchema() {
  return {
    '@context': CONTEXT,
    '@graph': [
      {
        '@type': 'MedicalClinic',
        '@id': CLINIC_ID,
        name: clinic.legalLine,
        alternateName: clinic.name,
        url: clinic.url,
        logo: `${clinic.url}/icon.svg`,
        telephone: clinic.phone.e164,
        email: clinic.email,
        image: `${clinic.url}/assets/images/og.jpg`,
        address: {
          '@type': 'PostalAddress',
          streetAddress: `${clinic.address.building}, ${clinic.address.street}, ${clinic.address.district}`,
          addressLocality: clinic.address.city,
          addressRegion: clinic.address.region,
          addressCountry: clinic.address.countryCode,
        },
        geo: { '@type': 'GeoCoordinates', ...clinic.geo },
        hasMap: clinic.links.map,
        areaServed: { '@type': 'AdministrativeArea', name: clinic.address.region },
        availableService: procedures.map(({ name, slug }) => ({
          '@type': 'MedicalProcedure',
          name,
          url: `${clinic.url}/procedures/${slug}`,
        })),
        founder: { '@id': doctorId(doctors[0].id) },
        employee: doctors.map(({ id }) => ({ '@id': doctorId(id) })),
        contactPoint: [
          {
            '@type': 'ContactPoint',
            contactType: 'appointments',
            telephone: clinic.phone.e164,
            availableLanguage: ['English', 'Tagalog'],
          },
          { '@type': 'ContactPoint', contactType: 'appointments via WhatsApp', url: clinic.links.whatsapp },
        ],
        openingHoursSpecification: {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: clinic.hours.days.map((day) => DAYS[day]),
          opens: time(clinic.hours.opens),
          closes: time(clinic.hours.closes),
        },
        paymentAccepted: clinic.payments.join(', '),
        currenciesAccepted: 'PHP',
        sameAs: [clinic.links.facebook, clinic.links.instagram, clinic.links.tiktok],
      },
      {
        '@type': 'WebSite',
        '@id': WEBSITE_ID,
        url: clinic.url,
        name: clinic.name,
        publisher: { '@id': CLINIC_ID },
        inLanguage: 'en-PH',
      },
    ],
  };
}

const doctorId = (id: string) => `${clinic.url}/about-us#${id}`;

/** Only what src/content/doctors.ts states: Hermoso's medical degree is from the University of Santo Tomas. */
const ALUMNI_OF: Record<string, object> = {
  hermoso: { '@type': 'CollegeOrUniversity', name: 'University of Santo Tomas' },
};

export function doctorsSchema() {
  return {
    '@context': CONTEXT,
    '@graph': doctors.map((doctor) => ({
      '@type': 'Person',
      '@id': doctorId(doctor.id),
      name: doctor.name,
      honorificSuffix: doctor.credentials,
      jobTitle: doctor.role,
      image: `${clinic.url}${doctor.image}`,
      description: doctor.bio,
      worksFor: { '@id': CLINIC_ID },
      ...(ALUMNI_OF[doctor.id] && { alumniOf: ALUMNI_OF[doctor.id] }),
      knowsAbout: doctor.facts,
    })),
  };
}

/** A BreadcrumbList node, always starting at Home. Put it in a page's @graph. Paths or full URLs. */
export function breadcrumbs(items: readonly { name: string; path: string }[]) {
  const trail = [{ name: 'Home', path: '/' }, ...items];
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absolute(item.path),
    })),
  };
}

function procedureNode(procedure: Procedure, knowledge?: Knowledge) {
  const alternateName = OTHER_NAMES[procedure.slug];
  const bodyLocation = BODY_LOCATION[procedure.slug];
  return {
    '@type': 'MedicalProcedure',
    name: procedure.name,
    description: knowledge?.about ?? procedure.description,
    ...(alternateName && { alternateName }),
    ...(bodyLocation && { bodyLocation }),
    ...(SURGICAL.has(procedure.slug) && { procedureType: 'https://schema.org/SurgicalProcedure' }),
    ...(NONINVASIVE.has(procedure.slug) && { procedureType: 'https://schema.org/NoninvasiveProcedure' }),
    ...(knowledge && { preparation: knowledge.care }),
    followup: knowledge?.recovery ?? procedure.downtime,
    provider: { '@id': CLINIC_ID },
  };
}

export function procedureSchema(procedure: Procedure, knowledge = knowledgeBySlug[procedure.slug]) {
  const url = `${clinic.url}/procedures/${procedure.slug}`;
  return {
    '@context': CONTEXT,
    '@graph': [
      {
        '@type': 'MedicalWebPage',
        '@id': `${url}#webpage`,
        url,
        name: procedure.name,
        description: procedure.description,
        dateModified: CONTENT_DATE,
        inLanguage: 'en-PH',
        isPartOf: { '@id': WEBSITE_ID },
        ...(stillExists(procedure.place) && {
          primaryImageOfPage: {
            '@type': 'ImageObject',
            contentUrl: `${clinic.url}/assets/images/stills/figure-at-${procedure.place}.avif`,
          },
        }),
        about: procedureNode(procedure, knowledge),
        publisher: { '@id': CLINIC_ID },
        breadcrumb: { '@id': `${url}#breadcrumb` },
      },
      {
        ...breadcrumbs([
          { name: 'Procedures', path: '/services' },
          { name: getGroup(procedure.group).title, path: `/services#${procedure.group}` },
          { name: procedure.name, path: url },
        ]),
        '@id': `${url}#breadcrumb`,
      },
    ],
  };
}

/** Pass a path such as '/faq' or a full URL. */
export function faqSchema(questions: readonly { question: string; answer: string }[], page: string) {
  const url = absolute(page);
  return {
    '@context': CONTEXT,
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    url,
    isPartOf: { '@id': WEBSITE_ID },
    mainEntity: questions.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };
}

const afterPhoto = (item: ProofCase) => pair(item, item.views[0]!).halves[1]!.src;

/** The first view of each case in the proof gallery, shown as its "after" photograph. */
export function gallerySchema() {
  const url = `${clinic.url}/proof-gallery`;
  return {
    '@context': CONTEXT,
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${url}#webpage`,
        url,
        name: 'Before and after photographs',
        inLanguage: 'en-PH',
        dateModified: CONTENT_DATE,
        isPartOf: { '@id': WEBSITE_ID },
        publisher: { '@id': CLINIC_ID },
        breadcrumb: { '@id': `${url}#breadcrumb` },
        mainEntity: {
          '@type': 'ImageGallery',
          image: proofCases.map((item) => ({
            '@type': 'ImageObject',
            contentUrl: `${clinic.url}${afterPhoto(item)}`,
            name: item.title,
            caption: item.caption,
            about: {
              '@type': 'MedicalProcedure',
              name: getProcedure(item.slug)?.name ?? item.title,
              url: `${clinic.url}/procedures/${item.slug}`,
            },
          })),
        },
      },
      { ...breadcrumbs([{ name: 'Proof gallery', path: '/proof-gallery' }]), '@id': `${url}#breadcrumb` },
    ],
  };
}
