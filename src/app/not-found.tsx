import Link from 'next/link';
import { Clearing, HoldScene, SandSection } from '@/experience/sand/SandSection';

export default function NotFound() {
  return (
    <>
      <HoldScene scene="hero" />
      <SandSection still="hero" first className="flex min-h-svh items-end gutter pb-16 lg:pb-24">
        <Clearing className="w-fit">
          <h1 className="font-mincho text-heading">Nothing is raked here.</h1>
          <p className="mt-5 max-w-[28em] text-lead">This page does not exist, or it has moved.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/services" className="button">
              See procedures
            </Link>
            <Link href="/" className="button button-quiet">
              Back to the start
            </Link>
          </div>
        </Clearing>
      </SandSection>
    </>
  );
}
