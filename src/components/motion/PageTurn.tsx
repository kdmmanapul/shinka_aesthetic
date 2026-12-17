import { ViewTransition } from 'react';

/**
 * Put once in every page, outside any element, or React ignores it. Its arrival starts a view transition, and the stylesheet draws
 * the incoming page in five bands from alternate sides. Browsers without view
 * transitions, and visitors who prefer less motion, get a plain page change.
 */
export function PageTurn() {
  return (
    <ViewTransition enter="page-turn" default="none">
      <i className="page-turn" aria-hidden="true" />
    </ViewTransition>
  );
}
