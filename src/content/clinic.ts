/** Verified business facts. Every page, the structured data and the sitemap read from here. */
export const clinic = {
  name: 'SHINKA',
  legalLine: 'SHINKA Cosmetic Surgery & Aesthetic Medicine',
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://shinka.ph').replace(/\/$/, ''),
  email: 'clinic@shinka.ph',
  phone: { display: '+63 960 649 6914', e164: '+639606496914' },
  address: {
    building: 'Ground Floor, MidPark Towers, Howell Tower',
    street: '5201 Luz Drive corner Abueva Street',
    district: 'Aseana City',
    city: 'Parañaque City',
    region: 'Metro Manila',
    country: 'Philippines',
    countryCode: 'PH',
  },
  landmark: 'Beside Metrobank',
  parking: 'Paid parking at Parqal Mall and MidPark Towers',
  /** The pin of the clinic's own Google Maps listing. */
  geo: { latitude: 14.5261852, longitude: 120.9893355 },
  /** Confirmed by the client on 17 December 2026. The two previous websites disagreed. */
  hours: {
    display: 'Monday to Saturday, 9 AM to 6 PM',
    opens: 9,
    closes: 18,
    /** 0 is Sunday. */
    days: [1, 2, 3, 4, 5, 6],
    timeZone: 'Asia/Manila',
  },
  payments: ['Cash', 'Bank transfer', 'GCash', 'Card', 'PayPal'],
  links: {
    map: 'https://maps.app.goo.gl/CGVGcfy7g4LZzCS37',
    whatsapp: 'https://wa.me/639606496914',
    messenger: 'https://m.me/61585568500371',
    facebook: 'https://www.facebook.com/profile.php?id=61585568500371',
    instagram: 'https://www.instagram.com/shinka_aesthetic_clinic/',
    tiktok: 'https://www.tiktok.com/@shinkaclinicph',
  },
} as const;

/** Date the page content was last reviewed. Update when copy changes. */
export const CONTENT_DATE = '2026-12-18';
