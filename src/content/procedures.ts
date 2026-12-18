export type ConcernId = 'face' | 'body' | 'skin' | 'hair' | 'wellness';

/** Where on the figure a procedure is shown. See src/experience/figure/scenes.ts. */
export type Place =
  | 'forehead'
  | 'brow'
  | 'eyes'
  | 'nose'
  | 'nose-tip'
  | 'nostrils'
  | 'cheeks'
  | 'lips'
  | 'mouth-corner'
  | 'chin'
  | 'jaw'
  | 'ear'
  | 'waist'
  | 'abdomen'
  | 'arms'
  | 'hips'
  | 'torso'
  | 'forearm'
  | 'legs'
  | 'skin'
  | 'hairline'
  | 'crown'
  | 'drip'
  | 'figure';

export interface Procedure {
  slug: string;
  name: string;
  group: GroupId;
  description: string;
  downtime: string;
  /** Set only where the clinic publishes a numeric range. Weeks are converted to days. */
  recoveryDays?: readonly [number, number];
  /** Intimate procedures use a general, clothed view. */
  place: Place;
}

/** What people also call a procedure. Shown on its page, in its title and in the structured data. */
export const OTHER_NAMES: Partial<Record<string, readonly string[]>> = {
  blepharoplasty: ['Eyelid surgery'],
  rhinoplasty: ['Nose job', 'Nose surgery'],
  liposuction: ['Fat removal surgery'],
  'tummy-tuck': ['Abdominoplasty'],
  'breast-augmentation': ['Breast implants'],
  'breast-lift': ['Mastopexy'],
  facelift: ['Rhytidectomy'],
  'brow-lift': ['Forehead lift'],
  'ear-surgery': ['Otoplasty'],
  'buccal-fat-removal': ['Cheek fat removal'],
  botox: ['Botulinum toxin'],
  'arm-tuck': ['Arm lift', 'Brachioplasty'],
};

/** Shown wherever the figure stands beside procedures. */
export const FIGURE_NOTE = 'The figure is an illustration, not a patient.';

export const concerns = [
  { id: 'face', name: 'Face' },
  { id: 'body', name: 'Body' },
  { id: 'skin', name: 'Skin' },
  { id: 'hair', name: 'Hair' },
  { id: 'wellness', name: 'Wellness' },
] as const satisfies readonly { id: ConcernId; name: string }[];

export const groups = [
  { id: 'facial-shape', title: 'Facial shape, aging, and contour', concern: 'face' },
  { id: 'surgical-facial', title: 'Surgical facial enhancement', concern: 'face' },
  { id: 'facial-detail', title: 'Nose, ears, and facial detail', concern: 'face' },
  { id: 'body-contouring', title: 'Body contouring and fat', concern: 'body' },
  { id: 'laser', title: 'Laser and advanced energy', concern: 'skin' },
  { id: 'skin', title: 'Skin issues and lesions', concern: 'skin' },
  { id: 'hair-scalp', title: 'Hair, scalp, and vascular', concern: 'hair' },
  { id: 'wellness', title: 'Wellness and regenerative medicine', concern: 'wellness' },
  { id: 'other', title: 'Other medical and aesthetic', concern: 'wellness' },
] as const satisfies readonly { id: string; title: string; concern: ConcernId }[];

export type GroupId = (typeof groups)[number]['id'];

/** Names, descriptions and downtime are the clinic's own published wording. */
export const procedures: readonly Procedure[] = [
  {
    slug: 'botox',
    name: 'Botox',
    group: 'facial-shape',
    description:
      'A wrinkle-relaxing injectable used for expression lines and selected facial balancing concerns.',
    downtime: 'Minimal downtime for most patients.',
    place: 'brow',
  },
  {
    slug: 'dermal-fillers',
    name: 'Dermal Fillers',
    group: 'facial-shape',
    description:
      'Injectable volume and contour support for selected facial areas, planned conservatively for natural-looking balance.',
    downtime: 'Minimal downtime; mild swelling or bruising may occur.',
    place: 'cheeks',
  },
  {
    slug: 'threads',
    name: 'Threads',
    group: 'facial-shape',
    description:
      'A minimally invasive lifting option for selected patients who want subtle support without surgery.',
    downtime: 'Often a few days to one week.',
    place: 'jaw',
  },
  {
    slug: 'chin-augmentation',
    name: 'Chin Augmentation',
    group: 'facial-shape',
    description: 'A profile-balancing procedure for improving chin projection and lower-face proportion.',
    downtime: 'Varies by technique and doctor assessment.',
    place: 'chin',
  },
  {
    slug: 'biostimulators',
    name: 'Biostimulators',
    group: 'facial-shape',
    description:
      'A collagen-supporting injectable treatment planned to improve firmness, skin quality, and facial support gradually.',
    downtime: 'Minimal downtime for most patients; mild swelling or tenderness may occur.',
    place: 'cheeks',
  },
  {
    slug: 'cheek-contouring',
    name: 'Cheek Contouring',
    group: 'facial-shape',
    description:
      'A facial balancing treatment for selected patients who want more definition or support through the cheek area.',
    downtime: 'Varies by technique; most non-surgical plans have minimal downtime.',
    place: 'cheeks',
  },
  {
    slug: 'jaw-contouring',
    name: 'Jaw Contouring',
    group: 'facial-shape',
    description:
      'A lower-face contouring plan designed around jawline definition, proportion, and natural facial balance.',
    downtime: 'Varies by technique and doctor assessment.',
    place: 'jaw',
  },
  {
    slug: 'blepharoplasty',
    name: 'Blepharoplasty',
    group: 'surgical-facial',
    description:
      'Eyelid surgery designed to refresh the eye area and address heaviness, excess skin, or tired-looking eyes.',
    downtime: 'Often around 7–14 days.',
    recoveryDays: [7, 14],
    place: 'eyes',
  },
  {
    slug: 'buccal-fat-removal',
    name: 'Buccal Fat Removal',
    group: 'surgical-facial',
    description:
      'A facial contouring procedure for selected patients who want a more refined cheek and lower-face shape.',
    downtime: 'Often around 5–10 days.',
    recoveryDays: [5, 10],
    place: 'cheeks',
  },
  {
    slug: 'forehead-reduction',
    name: 'Forehead Reduction',
    group: 'surgical-facial',
    description:
      'A hairline and forehead-balancing procedure planned for selected candidates after consultation.',
    downtime: 'Often around 10–14 days.',
    recoveryDays: [10, 14],
    place: 'forehead',
  },
  {
    slug: 'facelift',
    name: 'Facelift',
    group: 'surgical-facial',
    description:
      'A surgical facial rejuvenation procedure planned for selected patients with lower-face laxity or visible aging concerns.',
    downtime: 'Often several weeks, depending on the surgical plan.',
    place: 'jaw',
  },
  {
    slug: 'brow-lift',
    name: 'Brow Lift',
    group: 'surgical-facial',
    description:
      'A brow-positioning procedure designed to refresh the upper face while preserving a natural expression.',
    downtime: 'Often around 1–2 weeks for early recovery.',
    recoveryDays: [7, 14],
    place: 'brow',
  },
  {
    slug: 'lip-reshaping-and-lip-lift',
    name: 'Lip Reshaping and Lip Lift',
    group: 'surgical-facial',
    description:
      'A lip proportion procedure planned for selected patients who want improved shape, balance, or upper-lip display.',
    downtime: 'Often around 1–2 weeks, depending on the plan.',
    recoveryDays: [7, 14],
    place: 'lips',
  },
  {
    slug: 'dimpleplasty',
    name: 'Dimpleplasty',
    group: 'surgical-facial',
    description:
      'A focused procedure for selected patients who want a subtle dimple effect planned around facial movement and anatomy.',
    downtime: 'Often around a few days to one week.',
    place: 'mouth-corner',
  },
  {
    slug: 'rhinoplasty',
    name: 'Rhinoplasty',
    group: 'facial-detail',
    description:
      'A nose refinement procedure planned around facial balance, profile, and natural-looking proportion.',
    downtime: 'Often around 7–14 days, depending on the plan.',
    recoveryDays: [7, 14],
    place: 'nose',
  },
  {
    slug: 'alar-plasty',
    name: 'Alar Plasty',
    group: 'facial-detail',
    description:
      'A focused nose procedure for refining nostril width or alar shape while preserving facial harmony.',
    downtime: 'Often around 5–10 days.',
    recoveryDays: [5, 10],
    place: 'nostrils',
  },
  {
    slug: 'tip-plasty',
    name: 'Tip Plasty',
    group: 'facial-detail',
    description:
      'A focused nasal tip refinement procedure planned around profile, front-view balance, and natural-looking proportion.',
    downtime: 'Often around 7–14 days, depending on the plan.',
    recoveryDays: [7, 14],
    place: 'nose-tip',
  },
  {
    slug: 'cartilage-noselift',
    name: 'Cartilage Noselift',
    group: 'facial-detail',
    description:
      'A nose enhancement procedure using cartilage support, planned around nasal structure and facial harmony.',
    downtime: 'Often around 7–14 days, depending on the plan.',
    recoveryDays: [7, 14],
    place: 'nose',
  },
  {
    slug: 'ear-surgery',
    name: 'Ear Surgery',
    group: 'facial-detail',
    description:
      'A corrective ear procedure planned for selected patients who want improved ear shape, position, or proportion.',
    downtime: 'Often around 1–2 weeks for early recovery.',
    recoveryDays: [7, 14],
    place: 'ear',
  },
  {
    slug: 'eye-widening-procedures',
    name: 'Eye Widening Procedures',
    group: 'facial-detail',
    description:
      'A selected eye-area enhancement planned around eyelid shape, facial balance, and careful surgical assessment.',
    downtime: 'Often around 1–2 weeks, depending on the plan.',
    recoveryDays: [7, 14],
    place: 'eyes',
  },
  {
    slug: 'lip-reduction',
    name: 'Lip Reduction',
    group: 'facial-detail',
    description:
      'A lip proportion procedure for selected patients seeking a more balanced lip shape or volume relationship.',
    downtime: 'Often around 1–2 weeks for early healing.',
    recoveryDays: [7, 14],
    place: 'lips',
  },
  {
    slug: 'liposuction',
    name: 'Liposuction',
    group: 'body-contouring',
    place: 'waist',
    description:
      'A body contouring procedure for localized fat areas, planned according to anatomy and treatment goals.',
    downtime: 'Varies by area; commonly 1–2 weeks for early recovery.',
    recoveryDays: [7, 14],
  },
  {
    slug: 'tummy-tuck',
    name: 'Tummy Tuck',
    group: 'body-contouring',
    place: 'abdomen',
    description:
      'A surgical body procedure for selected patients seeking abdominal contour improvement and skin tightening.',
    downtime: 'Often several weeks, depending on the plan.',
  },
  {
    slug: 'breast-augmentation',
    name: 'Breast Augmentation',
    group: 'body-contouring',
    place: 'torso',
    description:
      'A breast enhancement procedure planned around proportion, shape, and a natural-looking result.',
    downtime: 'Often around 1–2 weeks for early recovery.',
    recoveryDays: [7, 14],
  },
  {
    slug: 'breast-lift',
    name: 'Breast Lift',
    group: 'body-contouring',
    place: 'torso',
    description: 'A surgical procedure for selected patients who want improved breast position and shape.',
    downtime: 'Often around 1–2 weeks for early recovery.',
    recoveryDays: [7, 14],
  },
  {
    slug: 'arm-tuck',
    name: 'Arm Tuck',
    group: 'body-contouring',
    place: 'arms',
    description:
      'A surgical contouring procedure for selected patients seeking improvement in upper-arm skin and shape.',
    downtime: 'Often several weeks, depending on the surgical plan.',
  },
  {
    slug: 'butt-enhancement',
    name: 'Butt Enhancement',
    group: 'body-contouring',
    place: 'torso',
    description:
      'A body-shaping plan for selected patients who want improved buttock contour, proportion, or support.',
    downtime: 'Varies by technique and doctor assessment.',
  },
  {
    slug: 'body-shaping-treatments',
    name: 'Body Shaping Treatments',
    group: 'body-contouring',
    place: 'hips',
    description:
      'A treatment plan for localized shaping concerns, selected after assessment of goals, anatomy, and recovery preferences.',
    downtime: 'Varies by treatment type and area.',
  },
  {
    slug: 'fractional-co2-laser',
    name: 'Fractional CO2 Laser',
    group: 'laser',
    place: 'skin',
    description:
      'An advanced resurfacing laser option for selected texture, scar, pore, or rejuvenation concerns.',
    downtime: 'Often several days to one week, depending on treatment intensity.',
  },
  {
    slug: 'ipl-hair-removal',
    name: 'IPL Hair Removal',
    group: 'laser',
    place: 'forearm',
    description:
      'A light-based hair reduction treatment planned across suitable treatment areas and skin types after assessment.',
    downtime: 'Minimal downtime for most patients.',
  },
  {
    slug: 'profhilo',
    name: 'Profhilo',
    group: 'skin',
    place: 'skin',
    description:
      'A skin hydration injectable selected for skin quality, elasticity, and a fresher-looking finish.',
    downtime: 'Minimal downtime for most patients.',
  },
  {
    slug: 'rejuran-healer',
    name: 'Rejuran Healer',
    group: 'skin',
    place: 'skin',
    description:
      'A skin quality treatment used to support repair, texture, elasticity, and overall skin condition.',
    downtime: 'Minimal to a few days, depending on skin response.',
  },
  {
    slug: 'acne-and-keloid-injections',
    name: 'Acne and Keloid Injections',
    group: 'skin',
    place: 'skin',
    description:
      'A targeted treatment option for selected acne or keloid concerns, planned according to skin response and assessment.',
    downtime: 'Minimal downtime for most patients.',
  },
  {
    slug: 'mesotherapy',
    name: 'Mesotherapy',
    group: 'skin',
    place: 'skin',
    description:
      'A skin-focused treatment selected for hydration, texture, or targeted support depending on patient goals.',
    downtime: 'Minimal to a few days, depending on skin response.',
  },
  {
    slug: 'milia-skin-tags-warts-and-mole-removal',
    name: 'Milia, Skin Tags, Warts, and Mole Removal',
    group: 'skin',
    place: 'skin',
    description:
      'A minor skin procedure for selected benign growths, planned after evaluation and suitability assessment.',
    downtime: 'Usually minimal; aftercare depends on the treatment area.',
  },
  {
    slug: 'scar-treatment',
    name: 'Scar Treatment',
    group: 'skin',
    place: 'skin',
    description:
      'A personalized scar-improvement plan selected according to scar type, age, skin response, and treatment goals.',
    downtime: 'Varies by treatment type and skin response.',
  },
  {
    slug: 'hair-transplant',
    name: 'Hair Transplant',
    group: 'hair-scalp',
    place: 'hairline',
    description:
      'A hair restoration procedure planned around hairline design, donor area, and long-term density goals.',
    downtime: 'Often around 7–10 days for visible early healing.',
    recoveryDays: [7, 10],
  },
  {
    slug: 'microneedling-with-exosomes',
    name: 'Microneedling with Exosomes',
    group: 'hair-scalp',
    place: 'crown',
    description:
      'A regenerative skin or scalp support treatment planned to improve texture, recovery, or hair-related concerns after assessment.',
    downtime: 'Often a few days, depending on skin response.',
  },
  {
    slug: 'sclerotherapy',
    name: 'Sclerotherapy',
    group: 'hair-scalp',
    place: 'legs',
    description:
      'A vascular treatment for selected visible vein concerns, planned after doctor assessment and suitability review.',
    downtime: 'Minimal downtime for most patients; compression or aftercare may be recommended.',
  },
  {
    slug: 'iv-therapy',
    name: 'IV Therapy',
    group: 'wellness',
    place: 'drip',
    description:
      'A wellness-focused IV treatment selected according to patient needs, suitability, and doctor guidance.',
    downtime: 'Minimal downtime for most patients.',
  },
  {
    slug: 'weight-management-program',
    name: 'Weight Management Program',
    group: 'wellness',
    place: 'figure',
    description:
      'A doctor-guided weight management plan shaped around health goals, lifestyle, and follow-up support.',
    downtime: 'No procedure downtime; follow-up rhythm depends on the plan.',
  },
  {
    slug: 'wellness-and-longevity-treatments',
    name: 'Wellness and Longevity Treatments',
    group: 'wellness',
    place: 'figure',
    description:
      'A personalized wellness treatment plan focused on long-term support, energy, recovery, and preventive care goals.',
    downtime: 'Minimal to none for most patients.',
  },
  {
    slug: 'nad-therapy',
    name: 'NAD+ Therapy',
    group: 'wellness',
    place: 'drip',
    description:
      'A wellness therapy option selected for patients seeking metabolic, recovery, or vitality support after consultation.',
    downtime: 'Minimal downtime for most patients.',
  },
  {
    slug: 'circumcision',
    name: 'Circumcision',
    group: 'other',
    place: 'figure',
    description:
      'A minor surgical procedure performed after appropriate consultation, preparation, and patient guidance.',
    downtime: 'Varies by patient; aftercare instructions are provided during consultation.',
  },
  {
    slug: 'axillary-scraping',
    name: 'Axillary Scraping',
    group: 'other',
    place: 'torso',
    description:
      'A focused underarm procedure for selected concerns, planned after assessment of goals and suitability.',
    downtime: 'Varies by plan and doctor assessment.',
  },
  {
    slug: 'nipple-correction',
    name: 'Nipple Correction',
    group: 'other',
    place: 'torso',
    description:
      'A minor corrective procedure planned for selected patients seeking improved nipple shape, position, or proportion.',
    downtime: 'Often around several days to one week for early recovery.',
  },
  {
    slug: 'cyst-excision',
    name: 'Cyst Excision',
    group: 'other',
    place: 'figure',
    description:
      'A minor surgical removal procedure for selected cyst concerns, performed after evaluation and planning.',
    downtime: 'Usually minimal to a few days, depending on the treatment area.',
  },
];

export const getProcedure = (slug: string) => procedures.find((procedure) => procedure.slug === slug);

export const getGroup = (id: GroupId) => groups.find((group) => group.id === id)!;

export const proceduresIn = (group: GroupId) => procedures.filter((procedure) => procedure.group === group);
