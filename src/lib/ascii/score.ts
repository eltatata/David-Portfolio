import { clamp, plateau, ramp } from '@/lib/math';

/**
 * The score of the page: how many screens of scroll each section lasts and
 * what happens at every point. The DOM panels and the canvas scenes both read
 * it, which is what keeps text and figures in step.
 */
export const SECTIONS = ['about', 'experience', 'projects', 'contact'] as const;
export type SectionKey = (typeof SECTIONS)[number];

interface Journey {
  intro: number;
  step: number;
  count: number;
}

export const ABOUT = { hold: 0.25, out: 0.85 };

export const EXPERIENCE = { intro: 0.55, step: 1.25, count: 6, out: 0.9 };
/** Where the last role has been read and the section starts to leave. */
export const EXPERIENCE_END =
  EXPERIENCE.intro + EXPERIENCE.step * EXPERIENCE.count;

export const PROJECTS = {
  intro: 0.55,
  step: 1.35,
  count: 4,
  finale: 0.9,
  out: 0.9,
};
/** The projects, then the invitation to see the rest. */
export const PROJECTS_JOURNEY: Journey = {
  ...PROJECTS,
  count: PROJECTS.count + 1,
};
/** Where the invitation has been read and the section starts to leave. */
export const PROJECTS_END =
  PROJECTS.intro + PROJECTS.step * PROJECTS.count + PROJECTS.finale;

export const CONTACT = { gather: 1 };

/** Scroll length of each section, in screens, on top of its own height. */
export const LENGTH: Record<SectionKey, number> = {
  about: ABOUT.hold + ABOUT.out,
  experience: EXPERIENCE_END + EXPERIENCE.out,
  projects: PROJECTS_END + PROJECTS.out,
  contact: CONTACT.gather,
};

/** Position, inside a section, where its title is fully on screen. */
export const TITLE_AT = 0.32;

/** Opacity of a section title, which is on stage until the first stop. */
export const titleAt = (x: number) =>
  plateau(x, 0.04, TITLE_AT - 0.06, 0.42, 0.6);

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

export { clamp, lerp, ramp, plateau as window4 } from '@/lib/math';
