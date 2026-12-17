'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

/**
 * Whether what passes a given strip of the viewport is light or dark. Where two overlap,
 * as a section edge does with the section before it, the later one lies on top and counts.
 */
export function useTone(rootMargin: string) {
  const pathname = usePathname();
  const [tone, setTone] = useState<'light' | 'dark'>('light');
  useEffect(() => {
    const grounds = [...document.querySelectorAll<HTMLElement>('[data-tone]')];
    const passing = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries)
          if (isIntersecting) passing.add(target);
          else passing.delete(target);
        const ground = grounds.findLast((element) => passing.has(element));
        if (ground) setTone(ground.dataset.tone === 'dark' ? 'dark' : 'light');
      },
      { rootMargin },
    );
    grounds.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [pathname, rootMargin]);
  return tone;
}
