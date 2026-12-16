'use client';

import { useEffect, useRef } from 'react';
import { clinic } from '@/content/clinic';
import { scenes as figureScenes, type StopName } from '@/experience/figure/scenes';
import { type Mark, watchMarks } from '@/experience/marks';
import { type SceneName, scenes as sandScenes } from '@/experience/sand/scenes';
import { gsap } from '@/lib/gsap';
import { useSection } from '@/lib/use-section';

const { opens, closes } = clinic.hours;
const HOURS = Array.from({ length: closes - opens + 1 }, (_, i) => opens + i);

const format = (hour: number) => {
  const minutes = Math.round((hour * 60) / 5) * 5;
  const h = Math.floor(minutes / 60);
  return `${h > 12 ? h - 12 : h}:${String(minutes % 60).padStart(2, '0')}`;
};

/** Every scene on the page has its hour, whichever stage shows it. */
const hourOf = (scene: string) => {
  if (scene === 'concerns') return figureScenes.face.landscape.hour;
  const figure = figureScenes[scene as Exclude<StopName, 'concerns'>] as typeof figureScenes.face | undefined;
  return (figure ?? sandScenes[scene as SceneName]).landscape.hour;
};

function hourAt(marks: Mark[], y: number, still: boolean) {
  const next = marks.findIndex(({ at }) => at > y);
  const from = marks[next < 0 ? marks.length - 1 : Math.max(0, next - 1)];
  if (!from) return opens;
  const to = marks[next];
  if (!to || y <= from.at) return hourOf(from.scene);
  const t = (y - from.at) / Math.max(1, to.at - from.at);
  if (still) return hourOf(t < 0.5 ? from.scene : to.scene);
  return hourOf(from.scene) + (hourOf(to.scene) - hourOf(from.scene)) * t * t * (3 - 2 * t);
}

/** The light crosses one clinic day as the page scrolls. This is its sundial. */
export function DayClock() {
  const { tone, sand: onSand } = useSection('-50% 0px -50% 0px');
  const hand = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let marks: Mark[] = [];
    let last = -1;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const unwatch = watchMarks('[data-pose], [data-scene]', (found) => {
      marks = found.sort((a, b) => a.at - b.at);
    });
    const frame = (_time: number, delta: number) => {
      const goal = hourAt(marks, window.scrollY, still);
      // Follows the light, which eases in the same way.
      const hour = last < 0 || still ? goal : last + (goal - last) * (1 - Math.exp((-delta / 1000) * 5.2));
      if (Math.abs(hour - last) < 0.0005 || !hand.current || !label.current) return;
      last = hour;
      hand.current.style.transform = `translateY(${((hour - opens) / (closes - opens)) * 100}%)`;
      label.current.textContent = format(hour);
    };
    gsap.ticker.add(frame);
    return () => {
      gsap.ticker.remove(frame);
      unwatch();
    };
  }, []);

  return (
    <div className="day-clock" data-tone-now={tone} data-label={onSand} aria-hidden="true">
      {HOURS.map((hour) => (
        <i key={hour} />
      ))}
      <div ref={hand} className="day-clock-hand">
        <span ref={label}>{format(opens)}</span>
      </div>
    </div>
  );
}
