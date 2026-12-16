'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

interface Section {
  tone: 'light' | 'dark';
  /** True while the sand is visible there, false on solid ground. */
  sand: boolean;
}

/** Describes whichever section is passing a given band of the viewport. */
export function useSection(rootMargin: string): Section {
  const pathname = usePathname();
  const [section, setSection] = useState<Section>({ tone: 'light', sand: true });
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          setSection({
            tone: (target as HTMLElement).dataset.tone === 'dark' ? 'dark' : 'light',
            sand: !target.classList.contains('ground'),
          });
        }
      },
      { rootMargin },
    );
    document.querySelectorAll('[data-tone]').forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [pathname, rootMargin]);
  return section;
}
