'use client';

import { type ComponentPropsWithoutRef, useEffect, useRef } from 'react';
import { watchMarks } from '@/experience/marks';
import { sand } from './director';
import { type SceneName } from './scenes';

type Still = 'hero' | 'garden' | 'waves' | 'dusk';

interface SandSectionProps extends ComponentPropsWithoutRef<'section'> {
  /** Still of the same scene, shown when WebGL is unavailable. */
  still: Still;
  /** Loads the still eagerly, for the first screen of a page. */
  first?: boolean;
  tone?: 'light' | 'dark';
}

/** A section the sand shows through. Everything else on the page covers it. */
export function SandSection({
  still,
  first = false,
  tone = 'light',
  children,
  className = '',
  ...rest
}: SandSectionProps) {
  const ref = useRef<HTMLElement>(null);
  // The opening starts before the first stroke of the rake.
  const file = still === 'hero' ? 'hero-unraked' : still;

  useEffect(() => {
    const element = ref.current;
    return element ? sand.addWindow(element) : undefined;
  }, []);

  return (
    <section ref={ref} data-tone={tone} className={`relative ${className}`} {...rest}>
      <div className="sand-still" data-still={still}>
        <picture>
          <source media="(max-aspect-ratio: 43/50)" srcSet={`/assets/images/stills/${file}-portrait.avif`} />
          <img
            src={`/assets/images/stills/${file}.avif`}
            alt=""
            width={1920}
            height={800}
            loading={first ? 'eager' : 'lazy'}
            fetchPriority={first ? 'high' : 'auto'}
          />
        </picture>
        {still === 'hero' ? <div className="sand-still-raked" /> : null}
      </div>
      {children}
    </section>
  );
}

/** Keeps the sand smooth behind its children so type stays legible. */
export function Clearing({ children, className = '', ...rest }: ComponentPropsWithoutRef<'div'>) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    return element ? sand.addClearing(element) : undefined;
  }, []);
  return (
    <div ref={ref} className={`clearing ${className}`} {...rest}>
      {children}
    </div>
  );
}

/** Marks where on the page a scene is fully composed. */
export function SceneMark({
  scene,
  at,
  className = '',
}: {
  scene: SceneName;
  at: string;
  className?: string;
}) {
  return (
    <i
      aria-hidden="true"
      data-scene={scene}
      className={`pointer-events-none absolute left-0 h-px w-px ${className}`}
      style={{ top: at }}
    />
  );
}

/** Collects the marks on a page and hands them to the camera. */
export function SceneTrack() {
  useEffect(
    () =>
      watchMarks('[data-scene]', (marks) =>
        sand.follow(marks.map(({ scene, at }) => ({ scene: scene as SceneName, at }))),
      ),
    [],
  );
  return null;
}

/** One fixed camera position, for pages without a scroll narrative. */
export function HoldScene({ scene }: { scene: SceneName }) {
  useEffect(() => {
    const apply = () => sand.hold(scene);
    apply();
    window.addEventListener('resize', apply);
    return () => window.removeEventListener('resize', apply);
  }, [scene]);
  return null;
}
