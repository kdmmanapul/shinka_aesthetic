'use client';

import Lenis from 'lenis';
import { usePathname } from 'next/navigation';
import { type ReactNode, useEffect } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { visit } from '@/lib/visit';

/**
 * Evens out wheel steps so the bands glide instead of ticking. Touch keeps
 * its native scrolling, and reduced motion skips this entirely.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    visit.navigated = true;
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ lerp: 0.12, anchors: { offset: 0 }, allowNestedScroll: true });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    ScrollTrigger.refresh();
  }, [pathname]);

  return children;
}
