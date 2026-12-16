'use client';

import { useEffect, useRef } from 'react';
import { clinic } from '@/content/clinic';
import { sand } from '@/experience/sand/director';
import { useSection } from '@/lib/use-section';

const { opens, closes } = clinic.hours;
const HOURS = Array.from({ length: closes - opens + 1 }, (_, i) => opens + i);

const format = (hour: number) => {
  const minutes = Math.round((hour * 60) / 5) * 5;
  const h = Math.floor(minutes / 60);
  return `${h > 12 ? h - 12 : h}:${String(minutes % 60).padStart(2, '0')}`;
};

/** The light crosses one clinic day as the page scrolls. This is its sundial. */
export function DayClock() {
  const { tone, sand: onSand } = useSection('-50% 0px -50% 0px');
  const hand = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let last = -1;
    sand.onHour = (hour) => {
      if (Math.abs(hour - last) < 0.004 || !hand.current || !label.current) return;
      last = hour;
      hand.current.style.transform = `translateY(${((hour - opens) / (closes - opens)) * 100}%)`;
      label.current.textContent = format(hour);
    };
    return () => {
      sand.onHour = null;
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
