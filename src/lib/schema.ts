import { clinic } from '@/content/clinic';
import { doctors } from '@/content/doctors';
import { getGroup, type Procedure } from '@/content/procedures';

const CLINIC_ID = `${clinic.url}/#clinic`;
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const time = (hour: number) => `${String(hour).padStart(2, '0')}:00`;

export function clinicSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'MedicalClinic',
    '@id': CLINIC_ID,
    name: clinic.legalLine,
    alternateName: clinic.name,
    url: clinic.url,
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
    hasMap: clinic.links.map,
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: clinic.hours.days.map((day) => DAYS[day]),
      opens: time(clinic.hours.opens),
      closes: time(clinic.hours.closes),
    },
    paymentAccepted: clinic.payments.join(', '),
    sameAs: [clinic.links.facebook, clinic.links.instagram, clinic.links.tiktok],
  };
}

export function doctorsSchema() {
  return {
    '@context': 'https://schema.org',
    '@graph': doctors.map((doctor) => ({
      '@type': 'Person',
      '@id': `${clinic.url}/about-us#${doctor.id}`,
      name: doctor.name,
      honorificSuffix: doctor.credentials,
      jobTitle: doctor.role,
      image: `${clinic.url}${doctor.image}`,
      worksFor: { '@id': CLINIC_ID },
    })),
  };
}

export function procedureSchema(procedure: Procedure) {
  const url = `${clinic.url}/procedures/${procedure.slug}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MedicalWebPage',
        '@id': url,
        url,
        name: procedure.name,
        description: procedure.description,
        about: {
          '@type': 'MedicalProcedure',
          name: procedure.name,
          description: procedure.description,
          followup: procedure.downtime,
        },
        publisher: { '@id': CLINIC_ID },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Procedures', item: `${clinic.url}/services` },
          {
            '@type': 'ListItem',
            position: 2,
            name: getGroup(procedure.group).title,
            item: `${clinic.url}/services#${procedure.group}`,
          },
          { '@type': 'ListItem', position: 3, name: procedure.name, item: url },
        ],
      },
    ],
  };
}
