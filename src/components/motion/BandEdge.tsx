import { type Paper } from '@/content/portraits';

/**
 * The first thing a section shows: its colour, arriving over the end of the section before
 * in bands from alternate sides. Drawn by the scroll position in CSS alone. Browsers
 * without scroll timelines get a straight edge.
 */
export function BandEdge({ colour }: { colour: Paper | 'wine' }) {
  return (
    <span className="band-edge" data-tone={colour === 'wine' ? 'dark' : 'light'} aria-hidden="true">
      {[0, 1, 2, 3].map((band) => (
        <i key={band} className={`paper-${colour}`} />
      ))}
    </span>
  );
}
