import { LineReveal } from '@/components/motion/LineReveal';
import { Clearing, SandSection, SceneMark } from '@/experience/sand/SandSection';

/** The idea behind the whole site, told once and plainly. */
export function Garden() {
  return (
    <SandSection still="garden" className="h-[175svh]">
      <SceneMark scene="garden" at="-16svh" />
      <SceneMark scene="garden" at="62svh" />
      <div className="sticky top-0 flex h-svh items-end gutter pb-10 lg:items-center lg:justify-end lg:pb-0">
        <Clearing className="lg:w-[46%] lg:max-w-2xl lg:pr-10">
          <LineReveal data-depart as="h2" className="font-mincho text-heading">
            The stone never moves.
          </LineReveal>
          <div className="mt-5 max-w-[31em] space-y-4 text-lead lg:mt-8">
            <p data-depart>
              In a dry garden, the gardener leaves the stone where it is and rakes the sand around it, line by
              line, until everything sits in balance.
            </p>
            <p data-depart>
              That is how we approach a face. You are the stone. We only refine what surrounds it.
            </p>
          </div>
        </Clearing>
      </div>
    </SandSection>
  );
}
