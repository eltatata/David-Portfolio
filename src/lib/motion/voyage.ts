import type Lenis from 'lenis';
import type { QuietArea } from '@/lib/ascii/engine';
import type { SectionKey } from '@/lib/ascii/score';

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
  at: Record<SectionKey, number>;
  section: SectionKey;
  x: number;
  quiet: Map<string, QuietArea>;
} = {
  /** Position inside every section, in screens. */
  at: { about: 0, experience: 0, projects: 0, contact: 0 },
  section: 'about',
  x: 0,
  quiet: new Map(),
};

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
