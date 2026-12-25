export const TAU = Math.PI * 2;

export const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Smoothstep of `value` between two edges. */
export const ramp = (value: number, from: number, to: number) => {
  const k = clamp((value - from) / (to - from));
  return k * k * (3 - 2 * k);
};

/** Up between a and b, down between c and d. */
export const plateau = (
  value: number,
  a: number,
  b: number,
  c: number,
  d: number,
) => ramp(value, a, b) * (1 - ramp(value, c, d));

/** A number from 0 to 1 that is always the same for the same arguments. */
export const random = (index: number, seed: number) => {
  const v = Math.sin((index + 1) * seed) * 43758.5453;
  return v - Math.floor(v);
};
