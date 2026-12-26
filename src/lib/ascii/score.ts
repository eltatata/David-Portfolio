import { clamp, plateau, ramp } from '@/lib/math';

/** Every length and position here is measured in screens of scroll. */
export const SECTIONS = ['about', 'experience', 'projects', 'contact'] as const;
export type SectionKey = (typeof SECTIONS)[number];

interface Journey {
  intro: number;
  step: number;
  count: number;
}

export const ABOUT = { hold: 0.25, out: 0.85 };

export const EXPERIENCE = { intro: 0.55, step: 1.25, count: 6, out: 0.9 };
export const EXPERIENCE_END =
  EXPERIENCE.intro + EXPERIENCE.step * EXPERIENCE.count;

export const PROJECTS = {
  intro: 0.55,
  step: 1.35,
  count: 4,
  finale: 0.9,
  out: 0.9,
};
export const PROJECTS_JOURNEY: Journey = {
  ...PROJECTS,
  // The link to the rest of the projects is one more stop.
  count: PROJECTS.count + 1,
};
export const PROJECTS_END =
  PROJECTS.intro + PROJECTS.step * PROJECTS.count + PROJECTS.finale;

export const CONTACT = { gather: 1 };

export const LENGTH: Record<SectionKey, number> = {
  about: ABOUT.hold + ABOUT.out,
  experience: EXPERIENCE_END + EXPERIENCE.out,
  projects: PROJECTS_END + PROJECTS.out,
  contact: CONTACT.gather,
};

export const TITLE_AT = 0.32;

export const titleOpacityAt = (x: number) =>
  plateau(x, 0.04, TITLE_AT - 0.06, 0.42, 0.6);

const TRAVEL = 0.44;

/** Whole numbers are stops: the camera rests on each before the next trip. */
export function cameraAt(x: number, { intro, step, count }: Journey): number {
  const s = Math.min((x - intro) / step, count - TRAVEL / 2);
  const stop = Math.floor(s);
  const frac = s - stop;
  const half = TRAVEL / 2;
  if (frac < half) return stop - 1 + ramp(frac + half, 0, TRAVEL);
  if (frac > 1 - half) return stop + ramp(frac - 1 + half, 0, TRAVEL);
  return stop;
}

export const stopProgress = (x: number, i: number, { intro, step }: Journey) =>
  clamp((x - intro) / step - i);

export const stopCentre = (i: number, { intro, step }: Journey) =>
  intro + step * (i + 0.55);

export const presence = (camera: number, i: number) =>
  1 - ramp(Math.abs(camera - i), 0.04, 0.3);
