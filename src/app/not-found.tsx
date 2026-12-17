import Link from 'next/link';
import { Opening } from '@/components/mirror/Opening';

/** The mirror is empty here, because there is nothing to show. */
export default function NotFound() {
  return (
    <Opening>
      <h1 className="max-w-[8em] font-display text-opening">There is nothing to see here.</h1>
      <p className="mt-6 max-w-[25em] text-lead">This page does not exist, or it has moved.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/services" className="button">
          See procedures
        </Link>
        <Link href="/" className="button button-quiet">
          Back to the start
        </Link>
      </div>
    </Opening>
  );
}
