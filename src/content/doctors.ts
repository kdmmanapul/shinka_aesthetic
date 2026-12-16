export const doctors = [
  {
    id: 'hermoso',
    name: 'Dr. John Christian M. Hermoso',
    credentials: 'MD, MMHOA',
    role: 'Founder, CEO and Head Cosmetic Surgeon',
    bio: 'Dr. Hermoso trained in cosmetic surgery through the Philippine Academy of Aesthetic Surgery and holds a Doctor of Medicine from the University of Santo Tomas. His approach combines surgical precision, ethical care, and natural-looking refinement.',
    facts: [
      'Licensed physician in the Philippines',
      'Cosmetic surgery training, Philippine Academy of Aesthetic Surgery',
      'Doctor of Medicine, University of Santo Tomas',
      'Leadership in clinical practice and clinic operations',
    ],
    image: '/assets/images/doctors/hermoso.webp',
    width: 2000,
    height: 2036,
    alt: 'Dr. John Christian Hermoso in black scrubs and surgical loupes, arms folded.',
  },
  {
    id: 'caras',
    name: 'Dr. Kristina Joy W. Caras',
    credentials: 'MD, MMHOA',
    role: 'Medical Director, Head of Aesthetic Medicine and Wellness Management',
    bio: 'Dr. Caras brings a dual clinical foundation in medicine and nursing, with hospital administration training and experience across aesthetic medicine, medical administration, and patient-centered clinical practice.',
    facts: [
      'Licensed physician and registered nurse in the Philippines',
      'Experience in medical administration and clinical operations',
    ],
    image: '/assets/images/doctors/caras.webp',
    width: 852,
    height: 845,
    alt: 'Dr. Kristina Joy Caras smiling in a white coat.',
  },
] as const;

export type Doctor = (typeof doctors)[number];
