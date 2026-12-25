/**
 * The score of the page: how many screens of scroll each section lasts and
 * what happens at every point. The DOM panels and the canvas scenes both read
 * it, which is what keeps text and figures in step.
 */
export const SECTIONS = ['about', 'experience', 'projects', 'contact'] as const;
export type SectionKey = (typeof SECTIONS)[number];

export const ABOUT = { hold: 0.25, out: 0.85 };
export const EXPERIENCE = { intro: 0.55, step: 1.25, count: 6, out: 0.9 };
export const PROJECTS = {
  intro: 0.55,
  step: 1.35,
  count: 4,
  finale: 0.9,
  out: 0.9,
};
export const CONTACT = { gather: 1 };

/** Scroll length of each section, in screens, on top of its own height. */
export const LENGTH: Record<SectionKey, number> = {
  about: ABOUT.hold + ABOUT.out,
  experience:
    EXPERIENCE.intro + EXPERIENCE.step * EXPERIENCE.count + EXPERIENCE.out,
  projects:
    PROJECTS.intro +
    PROJECTS.step * PROJECTS.count +
    PROJECTS.finale +
    PROJECTS.out,
  contact: CONTACT.gather,
};

/** Opacity of a section title, which is on stage until the first stop. */
export const titleAt = (x: number) =>
  window4(x, 0.04, TITLE_AT - 0.06, 0.42, 0.6);

/** Position, inside a section, where its title is fully on screen. */
export const TITLE_AT = 0.32;

export const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Smoothstep of `value` between two edges. */
export const ramp = (value: number, from: number, to: number) => {
  const k = clamp((value - from) / (to - from));
  return k * k * (3 - 2 * k);
};

/** Up between a and b, down between c and d. */
export const window4 = (
  value: number,
  a: number,
  b: number,
  c: number,
  d: number,
) => ramp(value, a, b) * (1 - ramp(value, c, d));

interface Journey {
  intro: number;
  step: number;
  count: number;
}

const TRAVEL = 0.44;

/**
 * Camera along the stops of a journey: whole numbers are stops, and it rests
 * on each one before travelling to the next.
 */
export function cameraAt(x: number, { intro, step, count }: Journey): number {
  const s = Math.min((x - intro) / step, count - TRAVEL / 2);
  const stop = Math.floor(s);
  const frac = s - stop;
  const half = TRAVEL / 2;
  if (frac < half) return stop - 1 + ramp(frac + half, 0, TRAVEL);
  if (frac > 1 - half) return stop + ramp(frac - 1 + half, 0, TRAVEL);
  return stop;
}

/** Progress from 0 to 1 while the camera is around stop `i`. */
export const stopProgress = (x: number, i: number, { intro, step }: Journey) =>
  clamp((x - intro) / step - i);

/** Scroll position, in screens, where stop `i` is best read. */
export const stopCentre = (i: number, { intro, step }: Journey) =>
  intro + step * (i + 0.55);

/** Opacity of the text of stop `i` for a camera position. */
export const presence = (camera: number, i: number) =>
  1 - ramp(Math.abs(camera - i), 0.04, 0.3);
