import { clamp } from '@/lib/math';

/**
 * Scenes paint with pure key colours, one per corner of the RGB cube, so the
 * hue of any pixel can be read back from three bits even after antialiasing.
 * The real colours are design tokens (`--tone-*` in globals.css).
 */
export const HUES = [
  'ion',
  'green',
  'jade',
  'vermilion',
  'plum',
  'amber',
  'bone',
] as const;
export type Hue = (typeof HUES)[number];

export const LEVELS = 8;

const KEYS: Record<Hue, [number, number, number]> = {
  ion: [0, 0, 1],
  green: [0, 1, 0],
  jade: [0, 1, 1],
  vermilion: [1, 0, 0],
  plum: [1, 0, 1],
  amber: [1, 1, 0],
  bone: [1, 1, 1],
};

const STEPS = 48;
const cache = new Map<Hue, string[]>();

/** Paint of a hue at a brightness from 0 to 1. */
export function ink(hue: Hue, value = 1): string {
  let shades = cache.get(hue);
  if (!shades) {
    const key = KEYS[hue];
    shades = Array.from({ length: STEPS + 1 }, (_, i) => {
      const c = key.map((k) => Math.round((k * 255 * i) / STEPS));
      return `rgb(${c.join(',')})`;
    });
    cache.set(hue, shades);
  }
  const step = Math.round(clamp(value) * STEPS);
  return shades[step];
}

/** Hue index for the three bits (blue, green, red) of a key colour. */
export const HUE_OF_BITS = [
  HUES.indexOf('bone'),
  HUES.indexOf('ion'),
  HUES.indexOf('green'),
  HUES.indexOf('jade'),
  HUES.indexOf('vermilion'),
  HUES.indexOf('plum'),
  HUES.indexOf('amber'),
  HUES.indexOf('bone'),
];
