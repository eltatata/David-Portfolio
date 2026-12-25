import type Lenis from 'lenis';
import type { QuietArea } from '@/lib/ascii/engine';
import { SECTIONS, type SectionKey } from '@/lib/ascii/score';

/**
 * Where the page is pinned. It must say the same as the `pinned` variant in
 * globals.css: everywhere else the sections flow one after the other.
 */
export const PINNED =
  '(scripting: enabled) and (prefers-reduced-motion: no-preference) and (min-height: 30rem)';

/**
 * What the visitor is looking at right now. The sections write it from their
 * scroll position and the canvas reads it once per frame.
 */
export const voyage: {
  /** Position inside every section, in screens. */
  at: Record<SectionKey, number>;
  /** Where text needs the canvas to be calm. */
  quiet: Map<string, QuietArea>;
} = {
  at: { about: 0, experience: 0, projects: 0, contact: 0 },
  quiet: new Map(),
};

/**
 * The section on stage and the position inside it. Worked out from all of them
 * each time, so it is right after any jump, whatever the order in which the
 * sections catch up.
 */
export function whereabouts() {
  const section = SECTIONS.findLast((key) => voyage.at[key] > 0) ?? SECTIONS[0];
  return { section, x: voyage.at[section] };
}

let lenis: Lenis | null = null;

export const setLenis = (instance: Lenis | null) => {
  lenis = instance;
};

/** Longest smooth trip, in screens. Further than that would be a flicker. */
const FAR = 2.5;

/**
 * Scrolls to a point of the page, smoothly unless motion is reduced. If it is
 * far, only the last stretch is travelled: no scene flashes by on the way.
 */
export function scrollToY(y: number) {
  if (lenis) {
    const trip = y - lenis.scroll;
    if (Math.abs(trip) > FAR * window.innerHeight) {
      const start = y - Math.sign(trip) * window.innerHeight;
      lenis.scrollTo(start, { immediate: true, force: true });
    }
    lenis.scrollTo(y, { duration: 1.4 });
  } else window.scrollTo({ top: y });
}

/** Puts the page at a point at once, for when the layout changes under it. */
export function jumpToY(y: number) {
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo({ top: y });
}
