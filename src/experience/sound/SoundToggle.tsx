'use client';

import { useEffect, useRef, useState } from 'react';
import { sand } from '@/experience/sand/director';
import { type GardenSound } from './garden-sound';

/** Off until pressed. The synthesiser itself is only fetched on the first press. */
export function SoundToggle({ className = '' }: { className?: string }) {
  const sound = useRef<GardenSound | null>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const onHide = () => {
      if (document.hidden) {
        sound.current?.stop();
        setOn(false);
      }
    };
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      sand.onRake = null;
      sound.current?.dispose();
      sound.current = null;
    };
  }, []);

  const toggle = async () => {
    if (on) {
      sound.current?.stop();
      sand.onRake = null;
      setOn(false);
      return;
    }
    setOn(true);
    if (!sound.current) {
      const { GardenSound } = await import('./garden-sound');
      sound.current = new GardenSound();
    }
    const garden = sound.current;
    sand.onRake = (speed) => {
      garden.setHour(sand.state.hour);
      garden.rake(speed);
    };
    await garden.start();
  };

  return (
    <button type="button" onClick={toggle} aria-pressed={on} className={`sound-toggle ${className}`}>
      <span aria-hidden="true" className="sound-lines">
        <i />
        <i />
        <i />
      </span>
      Sound<span className="sr-only"> of the garden</span>
    </button>
  );
}
