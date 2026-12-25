import { TAU } from '@/lib/math';
import type { Engine } from '../engine';
import type { Hue } from '../ink';

/**
 * The four signals that link Korea to the studio: the ridges turn into them
 * and they end up in a single cable. Heights are fractions of the screen.
 */
export const WAVES: { hue: Hue; at: number; freq: number; amp: number }[] = [
  { hue: 'plum', at: 0.3, freq: 5, amp: 0.05 },
  { hue: 'plum', at: 0.42, freq: 9, amp: 0.08 },
  { hue: 'green', at: 0.54, freq: 7, amp: 0.12 },
  { hue: 'amber', at: 0.68, freq: 12, amp: 0.07 },
];

export function waveAt(engine: Engine, index: number, x: number) {
  const { width, height, time } = engine;
  const { at, freq, amp } = WAVES[index];
  const cycles = engine.compact ? freq * 0.5 : freq;
  const swell = 0.55 + 0.45 * Math.sin(x / (width * 0.13) + time * 0.7);
  const phase = (x / width) * cycles * TAU + time * 1.8;
  return height * (at + amp * swell * Math.sin(phase));
}
