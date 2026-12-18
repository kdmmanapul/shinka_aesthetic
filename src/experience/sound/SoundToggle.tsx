'use client';

import { useSyncExternalStore } from 'react';
import { clinicMusic } from './clinic-music';

/** Off until pressed. The music itself is only fetched on the first press. */
export function SoundToggle({ className = '' }: { className?: string }) {
  const on = useSyncExternalStore(clinicMusic.subscribe, clinicMusic.isOn, () => false);
  return (
    <button
      type="button"
      onClick={clinicMusic.toggle}
      aria-pressed={on}
      className={`sound-toggle ${className}`}
    >
      <span aria-hidden="true" className="sound-lines">
        <i />
        <i />
        <i />
      </span>
      Music
    </button>
  );
}
