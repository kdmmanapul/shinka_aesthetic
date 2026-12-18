import type { ConcernId } from './procedures';

/**
 * The Shinka Proof Gallery: before and after photographs of real patients.
 *
 * Prepared by `pnpm assets:images` from assets-source/shinka/proof. Titles, captions and
 * timing come from the clinic's own published cards. Only cases whose card states the
 * patient's consent, or that were already on the clinic's website, are here.
 */
const VIEWS = {
  profile: 'Profile',
  'three-quarter': 'Three-quarter',
  front: 'Front',
  detail: 'Close profile',
  up: 'Looking up',
} as const;

type ViewId = keyof typeof VIEWS;

export interface ProofCase {
  /** Also the start of every file name in public/assets/images/proof. */
  id: string;
  title: string;
  /** The procedure page that explains it. */
  slug: string;
  caption: string;
  /** Says when the after photographs were taken, or what was done to them. */
  note?: string;
  /** Faces stand side by side. Eyes are wide, so before stands above after. */
  shape: 'side' | 'stacked';
  eyes: 'blurred' | 'outside' | 'shown';
  views: readonly ViewId[];
}

const ADJUSTED = 'Exposure and colour adjusted only.';

export const proof: readonly {
  id: string;
  title: string;
  concern: ConcernId;
  cases: readonly ProofCase[];
}[] = [
  {
    id: 'nose',
    title: 'Nose',
    concern: 'face',
    cases: [
      {
        id: 'rhinoplasty-1',
        title: 'Silicone rhinoplasty',
        slug: 'rhinoplasty',
        caption: 'A higher bridge and a more defined tip, in proportion.',
        shape: 'side',
        eyes: 'blurred',
        views: ['profile', 'three-quarter', 'front'],
      },
      {
        id: 'rhinoplasty-3',
        title: 'Gore-Tex rhinoplasty with alar lift',
        slug: 'rhinoplasty',
        caption: 'A higher bridge and a softly refined tip.',
        note: 'After photos taken seven days after surgery.',
        shape: 'side',
        eyes: 'blurred',
        views: ['profile', 'three-quarter', 'front'],
      },
      {
        id: 'rhinoplasty-4',
        title: 'Silicone rhinoplasty',
        slug: 'rhinoplasty',
        caption: 'A straighter, more defined bridge that still suits her face.',
        note: ADJUSTED,
        shape: 'side',
        eyes: 'blurred',
        views: ['profile', 'three-quarter', 'front'],
      },
      {
        id: 'rhinoplasty-5',
        title: 'Silicone rhinoplasty',
        slug: 'rhinoplasty',
        caption: 'Height added gently along the bridge, so the profile still reads as natural.',
        note: ADJUSTED,
        shape: 'side',
        eyes: 'blurred',
        views: ['detail', 'profile', 'three-quarter'],
      },
      {
        id: 'rhinoplasty-2',
        title: 'Silicone rhinoplasty',
        slug: 'rhinoplasty',
        caption: 'A taller, straighter bridge that still suits his face.',
        shape: 'side',
        eyes: 'blurred',
        views: ['three-quarter', 'front'],
      },
    ],
  },
  {
    id: 'eyes',
    title: 'Eyes',
    concern: 'face',
    cases: [
      {
        id: 'upper-eyelid-1',
        title: 'Upper eyelid surgery',
        slug: 'blepharoplasty',
        caption: 'Less heavy skin over the lashes, and a lighter upper lid.',
        shape: 'stacked',
        eyes: 'shown',
        views: ['front', 'up'],
      },
      {
        id: 'upper-eyelid-2',
        title: 'Upper eyelid surgery',
        slug: 'blepharoplasty',
        caption: 'A cleaner, more open lid.',
        note: 'Early after photos, while the lids were still healing.',
        shape: 'stacked',
        eyes: 'shown',
        views: ['front', 'profile'],
      },
      {
        id: 'lower-eyelid',
        title: 'Lower eyelid surgery',
        slug: 'blepharoplasty',
        caption: 'Flatter under-eye bags and a softer line from lid to cheek.',
        note: 'After photo taken one week after surgery.',
        shape: 'stacked',
        eyes: 'shown',
        views: ['front'],
      },
    ],
  },
  {
    id: 'contour',
    title: 'Chin, jaw and cheeks',
    concern: 'face',
    cases: [
      {
        id: 'chin-filler',
        title: 'Chin filler',
        slug: 'chin-augmentation',
        caption: 'More projection and a cleaner profile, without surgery.',
        shape: 'side',
        eyes: 'outside',
        views: ['profile', 'three-quarter', 'front'],
      },
      {
        id: 'contour-filler',
        title: 'Chin, jaw and cheek filler',
        slug: 'jaw-contouring',
        caption: 'A crisper jawline and more lift through the cheek, without surgery.',
        shape: 'side',
        eyes: 'outside',
        views: ['three-quarter', 'profile', 'front'],
      },
      {
        id: 'cheek-filler',
        title: 'Cheek filler',
        slug: 'cheek-contouring',
        caption: 'Fuller, softer cheeks that still look like her.',
        shape: 'side',
        eyes: 'blurred',
        views: ['front'],
      },
    ],
  },
  {
    id: 'body',
    title: 'Body and weight',
    concern: 'body',
    cases: [
      {
        id: 'weight-loss',
        title: 'Medically guided weight loss',
        slug: 'weight-management-program',
        caption: 'Patient-centered outcome, with careful follow\u2060-\u2060up.',
        shape: 'side',
        eyes: 'outside',
        views: ['front'],
      },
    ],
  },
];

export const proofCases = proof.flatMap(({ cases }) => cases);

/** One picture for each kind of case, for the home page. */
export const proofHighlights = [
  'rhinoplasty-1',
  'chin-filler',
  'upper-eyelid-1',
  'cheek-filler',
  'lower-eyelid',
  'rhinoplasty-5',
].map((id) => proofCases.find((item) => item.id === id)!);

export const casesFor = (slug: string) => proofCases.filter((item) => item.slug === slug);

/** Everything needed to show one view of a case. */
export function pair({ id, title, shape, eyes }: ProofCase, view: ViewId) {
  const size = shape === 'side' ? { width: 526, height: 654 } : { width: 960, height: 288 };
  const privacy =
    eyes === 'blurred'
      ? ' The eyes are blurred for privacy.'
      : eyes === 'outside'
        ? ' The eyes are not shown.'
        : '';
  return {
    ...size,
    view: VIEWS[view],
    halves: (['before', 'after'] as const).map((half) => ({
      half: half === 'before' ? 'Before' : 'After',
      src: `/assets/images/proof/${id}-${view}-${half}.webp`,
      alt: `${half === 'before' ? 'Before' : 'After'} ${title.charAt(0).toLowerCase()}${title.slice(1)}, ${VIEWS[view].toLowerCase()} view.${privacy}`,
    })),
  };
}
