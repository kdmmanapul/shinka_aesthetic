'use client';

import { type RefObject, useEffect, useState } from 'react';

/** True once the element has come into view. Stays true. */
export function useInView(ref: RefObject<Element | null>, rootMargin = '0px 0px -20% 0px') {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element || seen) return;
    const observer = new IntersectionObserver(([entry]) => entry?.isIntersecting && setSeen(true), {
      rootMargin,
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, rootMargin, seen]);
  return seen;
}
