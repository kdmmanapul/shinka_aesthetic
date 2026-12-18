export const doctors = [
  {
    id: 'hermoso',
    name: 'Dr. John Christian M. Hermoso',
    credentials: 'MD, MMHOA',
    role: 'Founder, CEO and Head Cosmetic Surgeon',
    focus: 'Body contouring',
    bio: 'Dr. Hermoso completed fellowship training in cosmetic surgery with the Philippine Academy of Aesthetic Surgery and holds a Doctor of Medicine from the University of Santo Tomas. His approach combines surgical precision, ethical care, and natural-looking refinement.',
    facts: [
      'Licensed physician in the Philippines',
      'Fellowship training in cosmetic surgery, Philippine Academy of Aesthetic Surgery',
      'Doctor of Medicine, University of Santo Tomas',
      'Master in Management, Hospital Administration, Philippine Christian University',
      'Member, Philippine Medical Association and Pasay-Parañaque Medical Society',
    ],
    image: '/assets/images/doctors/hermoso.webp',
    width: 2000,
    height: 1700,
    alt: 'Dr. John Christian Hermoso in a white coat over dark scrubs.',
  },
  {
    id: 'caras',
    name: 'Dr. Kristina Joy W. Caras',
    credentials: 'MD, MMHOA',
    role: 'Medical Director, Head of Aesthetic Medicine and Wellness Management',
    focus: 'Rhinoplasty and blepharoplasty',
    bio: 'Dr. Caras brings a dual clinical foundation in medicine and nursing, with hospital administration training and experience across aesthetic medicine, medical administration, and patient-centered clinical practice.',
    facts: [
      'Licensed physician and registered nurse in the Philippines',
      'Fellowship training in cosmetic surgery, Philippine Academy of Aesthetic Surgery',
      'Doctor of Medicine and Bachelor of Science in Nursing, Our Lady of Fatima University',
      'Master in Management, Hospital Administration, Philippine Christian University',
      'In clinical practice since 2019',
      'Member, Philippine Medical Association and Pangasinan Medical Society',
    ],
    image: '/assets/images/doctors/caras.webp',
    width: 852,
    height: 845,
    alt: 'Dr. Kristina Joy Caras smiling in a white coat.',
  },
] as const;

export type Doctor = (typeof doctors)[number];
