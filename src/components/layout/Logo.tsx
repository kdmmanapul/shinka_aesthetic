import { CHARACTERS, WORDMARK } from '@/components/logo-paths';

/** The oval with 進化, "evolution". Colour comes from the theme. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 218" className={className} aria-hidden="true">
      <ellipse cx="100" cy="109" rx="95.5" ry="104.5" fill="none" stroke="currentColor" strokeWidth="4.4" />
      <svg x="45" y="21" width="110" height="176" viewBox={CHARACTERS.viewBox}>
        <path fill="currentColor" fillRule="evenodd" d={CHARACTERS.path} />
      </svg>
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <svg viewBox={WORDMARK.viewBox} className={className} aria-hidden="true">
      <path fill="currentColor" fillRule="evenodd" d={WORDMARK.path} />
    </svg>
  );
}
