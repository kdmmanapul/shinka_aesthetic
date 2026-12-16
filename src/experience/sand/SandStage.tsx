'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { whenNear } from '@/experience/marks';
import { sand } from './director';

/**
 * The one canvas behind every page. It lives in the root layout, so moving
 * between pages moves the camera instead of rebuilding the scene.
 */
export function SandStage() {
  const ref = useRef<HTMLCanvasElement>(null);
  const begin = useRef<(() => void) | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const root = document.documentElement;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let cancelled = false;
    let stop: (() => void) | undefined;

    const start = async () => {
      const { SandRenderer } = await import('./renderer');
      if (cancelled) return;
      const renderer = await SandRenderer.create(canvas);
      if (cancelled) {
        renderer.dispose();
        return;
      }
      sand.attach(canvas, renderer, reduced.matches);
      sand.draw(
        window.scrollY < window.innerHeight * 0.5 && Boolean(document.querySelector('[data-still="hero"]')),
      );
      sand.onReady = () => {
        root.dataset.sand = 'on';
      };
      // Lets scripts/capture-stills.ts pose the garden. Removed from production builds.
      if (process.env.NODE_ENV !== 'production') Object.assign(window, { sand });

      const onResize = () => sand.resize();
      const onMove = (event: PointerEvent) =>
        sand.point(event.clientX / window.innerWidth, event.clientY / window.innerHeight);
      const onLeave = () => sand.lift();
      const onLost = (event: Event) => {
        event.preventDefault();
        root.dataset.sand = 'off';
      };
      window.addEventListener('resize', onResize);
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerup', onLeave);
      window.addEventListener('pointercancel', onLeave);
      document.addEventListener('pointerleave', onLeave);
      canvas.addEventListener('webglcontextlost', onLost);
      stop = () => {
        window.removeEventListener('resize', onResize);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onLeave);
        window.removeEventListener('pointercancel', onLeave);
        document.removeEventListener('pointerleave', onLeave);
        canvas.removeEventListener('webglcontextlost', onLost);
        sand.detach();
        renderer.dispose();
      };
    };

    begin.current = () => {
      begin.current = null;
      // Without WebGL2 the page keeps its still photographs of the garden.
      start().catch(() => {
        root.dataset.sand = 'off';
      });
    };

    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  useEffect(() => {
    sand.lift();
    sand.invalidate();
    // The home page reaches the garden only at its end, so it is prepared on the way there.
    return whenNear('.sand-still', '150% 0px', () => begin.current?.());
  }, [pathname]);

  return <canvas ref={ref} className="sand-canvas" aria-hidden="true" />;
}
