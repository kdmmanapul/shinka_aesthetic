import { Sheet } from './mirror/Sheet';
import { Start } from '@/features/consultation/Start';

/** The same wall in the evening. The mirror is empty: the next person in it is the visitor. */
export function Closing({ procedure }: { procedure?: string }) {
  return (
    <section id="visit" className="wall evening" aria-labelledby="visit-title">
      <div className="sheet" aria-hidden="true">
        <Sheet name="evening" tall="evening-tall" />
      </div>
      <div className="evening-words gutter py-12 lg:py-24">
        <h2 id="visit-title" className="max-w-[9em] font-display text-heading">
          Ready for the next step?
        </h2>
        <p className="mt-5 mb-9 max-w-[26em] text-lead">
          Book your private consultation. Tell us what you want to improve, and we’ll guide the next step.
        </p>
        <Start procedure={procedure} />
      </div>
    </section>
  );
}
