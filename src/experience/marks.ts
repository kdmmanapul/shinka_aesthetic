/** A scene tied to a place on the page. */
export interface Mark {
  scene: string;
  /** Document offset in pixels at which the scene is fully composed. */
  at: number;
}

/** Reports where the scene marks lie, now and whenever the layout changes. */
export function watchMarks(selector: string, report: (marks: Mark[]) => void) {
  const measure = () =>
    report(
      Array.from(document.querySelectorAll<HTMLElement>(selector))
        // Marks can be switched off with CSS, for example when motion is reduced.
        .filter((mark) => mark.getClientRects().length > 0)
        .map((mark) => ({
          scene: mark.dataset.scene ?? mark.dataset.pose ?? '',
          at: Math.round(mark.getBoundingClientRect().top + window.scrollY),
        })),
    );
  measure();
  const observer = new ResizeObserver(measure);
  observer.observe(document.body);
  return () => observer.disconnect();
}

/** Calls `begin` the first time a matching section comes near, so a page loads only the stage it shows. */
export function whenNear(selector: string, margin: string, begin: () => void) {
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
      observer.disconnect();
      begin();
    },
    { rootMargin: margin },
  );
  document.querySelectorAll(selector).forEach((section) => observer.observe(section));
  return () => observer.disconnect();
}
