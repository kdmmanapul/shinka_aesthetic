import Link from 'next/link';
import { Opening } from '@/components/portrait/Opening';

export default function NotFound() {
  return (
    <Opening paper="chalk" mixed={['elder', 'lead', 'curls', 'man', 'glasses']} className="min-h-svh">
      <h1 className="font-display text-opening">This page is out of place.</h1>
      <p className="mt-5 max-w-[24em] text-lead">It does not exist, or it has moved.</p>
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
