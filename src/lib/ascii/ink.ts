import { clamp } from '@/lib/math';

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

/**
 * Not the real colours, which are the `--tone-*` tokens. One corner of the RGB
 * cube each, so three bits give back the hue of a pixel, antialiased or not.
 */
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

/** Indexed by the bits of a key colour: 4 is red, 2 green and 1 blue. */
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
