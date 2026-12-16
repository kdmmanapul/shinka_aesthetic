'use client';

import { type ComponentPropsWithoutRef, useEffect, useRef } from 'react';
import { type FaceArea } from '@/content/procedures';
import { sand } from './director';
import { type SceneName } from './scenes';

type Still = 'hero' | 'garden' | 'face' | 'concerns' | 'waves' | 'dusk';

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
  useEffect(() => {
    const measure = () => {
      const marks = document.querySelectorAll<HTMLElement>('[data-scene]');
      sand.follow(
        Array.from(marks)
          // Marks can be switched off with CSS, for example when motion is reduced.
          .filter((mark) => mark.getClientRects().length > 0)
          .map((mark) => ({
            scene: mark.dataset.scene as SceneName,
            at: Math.round(mark.getBoundingClientRect().top + window.scrollY),
          })),
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    return () => observer.disconnect();
  }, []);
  return null;
}

/** One fixed camera position, for pages without a scroll narrative. */
export function HoldScene({ scene, area }: { scene: SceneName; area?: FaceArea }) {
  useEffect(() => {
    const apply = () => sand.hold(scene, area);
    apply();
    if (area) sand.touch(area);
    window.addEventListener('resize', apply);
    return () => {
      window.removeEventListener('resize', apply);
      if (area) sand.touch(null);
    };
  }, [scene, area]);
  return null;
}
