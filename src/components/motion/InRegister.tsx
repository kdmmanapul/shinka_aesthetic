'use client';

import { type ComponentPropsWithoutRef, type ElementType, useLayoutEffect, useRef, useState } from 'react';
import { MOTION_OK } from '@/lib/gsap';
import { visit } from '@/lib/visit';

type InRegisterProps<T extends ElementType> = {
  as?: T;
  /** For the first screen of a page: moves only when the visitor arrives from another page. */
  immediate?: boolean;
} & ComponentPropsWithoutRef<T>;

/**
 * Type that is printed slightly out of register and slides into place as it is reached.
 * Every line is cut in three: the middle band goes one way, the outer two the other.
 * The server sends plain text, and plain text is what remains once it has settled.
 */
export function InRegister<T extends ElementType = 'h2'>({
  as,
  immediate = false,
  className = '',
  children,
  ...rest
}: InRegisterProps<T>) {
  const Tag: ElementType = as ?? 'h2';
  const ref = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState<'plain' | 'apart' | 'moving'>('plain');

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || !window.matchMedia(MOTION_OK).matches || (immediate && !visit.navigated)) return;
    if (!immediate && element.getBoundingClientRect().bottom < 0) return;
    // Two frames apart, so the browser has drawn the shifted bands before they move.
    let frame = 0;
    const settle = () => {
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => setPhase('moving'));
      });
    };
    setPhase('apart');
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        settle();
      },
      { rootMargin: '0px 0px -14% 0px' },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [immediate]);

  return (
    <Tag ref={ref} className={`register ${className}`} data-phase={phase} {...rest}>
      <span
        className="register-outer"
        onTransitionEnd={(event: { propertyName: string }) =>
          event.propertyName === 'transform' && setPhase('plain')
        }
      >
        {children}
      </span>
      {phase === 'plain' ? null : (
        <span className="register-middle" aria-hidden="true">
          {children}
        </span>
      )}
    </Tag>
  );
}
