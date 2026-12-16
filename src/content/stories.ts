/** Published before and after graphics. Titles are the labels printed on the originals. */
export const results = [
  {
    id: 'chin-jaw-cheek',
    title: 'Non-surgical chin, jaw and cheek augmentation',
    note: 'Natural-looking improvement with balanced facial proportion.',
    image: '/assets/images/results/chin-jaw-cheek.webp',
    width: 2000,
    height: 1088,
    alt: 'Two photographs of the same man in three-quarter profile, before and after non-surgical chin, jaw and cheek augmentation. His eyes are covered for privacy.',
  },
  {
    id: 'rhinoplasty',
    title: 'Gore-Tex rhinoplasty with alar lift',
    note: 'Subtle surgical planning focused on harmony and balance. Seven days after surgery.',
    image: '/assets/images/results/rhinoplasty.webp',
    width: 1080,
    height: 706,
    alt: 'Two profile photographs of the same patient, before and seven days after rhinoplasty with an alar lift. The eyes are covered for privacy.',
  },
  {
    id: 'weight-loss',
    title: 'Medically guided weight loss program',
    note: 'Patient-centered outcome with careful follow-up.',
    image: '/assets/images/results/weight-loss.webp',
    width: 2000,
    height: 1198,
    alt: 'Two mirror photographs of the same woman before and after a medically guided weight loss program. Her face is outside the frame for privacy.',
  },
] as const;

/** Verified Facebook reviews, word for word. */
export const reviews = [
  { quote: 'Fresh result, still looks like me.', procedure: 'Botox' },
  { quote: 'Natural result. Clearly explained and not pushy.', procedure: 'Closed silicone rhinoplasty' },
  { quote: 'Subtle plan, natural result, bagay sa face ko.', procedure: 'Facial rejuvenation' },
  { quote: 'Still firm after almost a year. Thank you, Dr. JC!', procedure: 'Skinbooster' },
  { quote: 'The team made me feel comfortable and guided.', procedure: 'Liposuction' },
  { quote: 'Honest consultation and smooth follow-up.', procedure: 'Body contouring' },
  { quote: 'Organized, patient, and safe from consult to procedure.', procedure: 'Hair transplant' },
  { quote: 'Great work and highly recommended.', procedure: 'Submental liposuction and buccal fat removal' },
] as const;

/**
 * Featured treatments from the live homepage. `slug` points to the closest
 * procedure page; the clinic should confirm those pairings before launch.
 */
export const treatments = [
  { name: 'Juvelook', slug: 'biostimulators', image: '/assets/images/products/juvelook.webp' },
  { name: 'Skinfill Bacio', slug: 'dermal-fillers', image: null },
  { name: 'Rejuran Healer', slug: 'rejuran-healer', image: '/assets/images/products/rejuran.webp' },
  { name: 'Aqualyx', slug: 'body-shaping-treatments', image: '/assets/images/products/aqualyx.webp' },
  { name: 'Profhilo', slug: 'profhilo', image: '/assets/images/products/profhilo.webp' },
  { name: 'Sculptra', slug: 'biostimulators', image: '/assets/images/products/sculptra.webp' },
] as const;
