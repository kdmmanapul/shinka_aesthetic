'use client';

import { useEffect, useRef } from 'react';
import { type Person } from '@/content/portraits';
import { MOTION_OK } from '@/lib/gsap';

/**
 * One blink, laid over the eyes of a still. The clip starts and ends on that same still,
 * so it can appear and leave unseen. Loads only when it is about to play.
 */
export function Blink({ person, play, delay = 0 }: { person: Person; play: boolean; delay?: number }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!play || !video || !window.matchMedia(MOTION_OK).matches) return;
    const timer = window.setTimeout(() => {
      video.currentTime = 0;
      // Browsers may refuse, for example to save battery. The still is enough then.
      video.play().then(
        () => (video.dataset.seen = ''),
        () => {},
      );
    }, delay);
    return () => window.clearTimeout(timer);
  }, [play, delay]);

  return (
    <video
      ref={ref}
      src={`/assets/portraits/${person}.mp4`}
      className="blink"
      preload="none"
      muted
      playsInline
      disablePictureInPicture
      aria-hidden="true"
      tabIndex={-1}
      onEnded={(event) => delete event.currentTarget.dataset.seen}
    />
  );
}
