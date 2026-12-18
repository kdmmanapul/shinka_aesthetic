'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { whenNear } from '@/experience/marks';
import { figure } from './director';

const pageLoaded = () =>
  document.readyState === 'complete'
    ? Promise.resolve()
    : new Promise((resolve) => window.addEventListener('load', resolve, { once: true }));

/**
 * The canvas of the figure. It lives in the root layout beside the sand, so
 * moving between pages moves the camera instead of rebuilding the scene.
 */
export function FigureStage() {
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
      // The page comes first. Its stills hold the place until then.
      await pageLoaded();
      const { FigureRenderer } = await import('./renderer');
      if (cancelled) return;
      const renderer = await FigureRenderer.create(canvas);
      if (figure.wantsBody) await renderer.loadBody();
      if (cancelled) {
        renderer.dispose();
        return;
      }
      figure.onReady = () => {
        root.dataset.figure = 'on';
        const finish = async () => {
          if (!renderer.complete) {
            await renderer.loadBody();
            figure.complete();
          }
        };
        finish().catch(() => undefined); // What already stands stays.
      };
      figure.attach(canvas, renderer, reduced.matches);
      // Lets scripts/capture-stills.ts pose the figure. Removed from production builds.
      if (process.env.NODE_ENV !== 'production') {
        Object.assign(window, { figure, figureRenderer: renderer, figureScenes: await import('./scenes') });
      }

      const onResize = () => figure.resize();
      const onMove = (event: PointerEvent) => {
        if (event.pointerType === 'mouse') figure.attend((event.clientX / window.innerWidth) * 2 - 1);
      };
      const onLost = (event: Event) => {
        event.preventDefault();
        root.dataset.figure = 'off';
      };
      window.addEventListener('resize', onResize);
      window.addEventListener('pointermove', onMove, { passive: true });
      canvas.addEventListener('webglcontextlost', onLost);
      stop = () => {
        window.removeEventListener('resize', onResize);
        window.removeEventListener('pointermove', onMove);
        canvas.removeEventListener('webglcontextlost', onLost);
        figure.detach();
        renderer.dispose();
      };
    };

    begin.current = () => {
      begin.current = null;
      // Without WebGL2 the page keeps its stills.
      start().catch(() => {
        root.dataset.figure = 'off';
      });
    };

    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  useEffect(() => {
    figure.invalidate();
    return whenNear('.figure-still', '60% 0px', () => begin.current?.());
  }, [pathname]);

  return <canvas ref={ref} className="figure-canvas" aria-hidden="true" />;
}
