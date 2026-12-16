'use client';

import { type ComponentPropsWithoutRef, useEffect, useLayoutEffect, useRef } from 'react';
import { type ConcernId, type Place } from '@/content/procedures';
import { watchMarks } from '@/experience/marks';
import { figure } from './director';
import { type StopName } from './scenes';

/** A scene of the home page, or the view of one procedure. Shot by scripts/capture-stills.ts. */
export type FigureStill = 'hero' | 'profile' | ConcernId | `at-${Place}`;

interface FigureSectionProps extends ComponentPropsWithoutRef<'section'> {
  /** Still of the same scene. It holds the page until the figure is drawn, or for good without WebGL. */
  still: FigureStill;
  /** Loads the still eagerly, for the first screen of a page. */
  first?: boolean;
}

/** A section with the figure behind it. */
export function FigureSection({
  still,
  first = false,
  children,
  className = '',
  ...rest
}: FigureSectionProps) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    return element ? figure.addWindow(element) : undefined;
  }, []);

  return (
    <section ref={ref} data-tone="light" className={`relative ${className}`} {...rest}>
      <div className="figure-still">
        <picture>
          <source
            media="(max-aspect-ratio: 43/50)"
            srcSet={`/assets/images/stills/figure-${still}-portrait.avif`}
          />
          <img
            src={`/assets/images/stills/figure-${still}.avif`}
            alt=""
            width={1920}
            height={800}
            loading={first ? 'eager' : 'lazy'}
            fetchPriority={first ? 'high' : 'auto'}
          />
        </picture>
      </div>
      {children}
    </section>
  );
}

/** Marks where on the page a scene is fully composed. */
export function PoseMark({ pose, at, className = '' }: { pose: StopName; at: string; className?: string }) {
  return (
    <i
      aria-hidden="true"
      data-pose={pose}
      className={`pointer-events-none absolute left-0 h-px w-px ${className}`}
      style={{ top: at }}
    />
  );
}

/** Collects the marks on a page and hands them to the camera. */
export function PoseTrack() {
  useEffect(
    () =>
      watchMarks('[data-pose]', (marks) =>
        figure.follow(marks.map(({ scene, at }) => ({ scene: scene as StopName, at }))),
      ),
    [],
  );
  return null;
}

/** One fixed view, for pages without a scroll narrative. */
export function HoldPlace({ place }: { place: Place }) {
  useLayoutEffect(() => figure.hold(place), [place]);
  return null;
}
