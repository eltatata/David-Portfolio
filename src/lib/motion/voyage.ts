import type Lenis from 'lenis';
import type { QuietArea } from '@/lib/ascii/engine';
import { SECTIONS, type SectionKey } from '@/lib/ascii/score';

/** The `pinned` variant in globals.css must say the same. */
export const PINNED =
  '(scripting: enabled) and (prefers-reduced-motion: no-preference) and (min-height: 30rem)';

/** Written by the sections and the navbar, read by the canvas once per frame. */
export const voyage: {
  at: Record<SectionKey, number>;
  quiet: Map<string, QuietArea>;
  paused: boolean;
} = {
  at: { about: 0, experience: 0, projects: 0, contact: 0 },
  quiet: new Map(),
  paused: false,
};

export function whereabouts() {
  const section = SECTIONS.findLast((key) => voyage.at[key] > 0) ?? SECTIONS[0];
  return { section, x: voyage.at[section] };
}

let lenis: Lenis | null = null;

export const setLenis = (instance: Lenis | null) => {
  lenis = instance;
};

const LONGEST_SMOOTH_TRIP = 2.5;

/** Travels only the last stretch of a long trip, so no scene flashes by. */
export function scrollToY(y: number) {
  if (lenis) {
    const trip = y - lenis.scroll;
    if (Math.abs(trip) > LONGEST_SMOOTH_TRIP * window.innerHeight) {
      const start = y - Math.sign(trip) * window.innerHeight;
      lenis.scrollTo(start, { immediate: true, force: true });
    }
    lenis.scrollTo(y, { duration: 1.4 });
  } else window.scrollTo({ top: y });
}

export function jumpToY(y: number) {
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo({ top: y });
}
