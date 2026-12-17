/** The clinic's position, word for word from its About page. */
export const position = [
  'We don’t change who you are.',
  'We thoughtfully refine who you’ve always been.',
] as const;

/** The Shinka Manifesto, word for word from the clinic's About page. */
export const manifesto = [
  'Beauty should never erase identity.',
  'Refinement is more powerful than transformation.',
  'Trust begins with honest conversations.',
  'Natural results age beautifully.',
] as const;

/** The clinic's three stages of care, paired with its own supporting lines. */
export const care = [
  { title: 'Private consultation', text: 'Calm consultations and clear recommendations.' },
  {
    title: 'Surgical planning',
    text: 'Anatomy-first planning, so results look natural and preserve identity.',
  },
  { title: 'Long-term aftercare', text: 'Private scheduling, recovery guidance and guided aftercare.' },
] as const;
