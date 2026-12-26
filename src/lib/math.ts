export const TAU = Math.PI * 2;

export const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const ramp = (value: number, from: number, to: number) => {
  const k = clamp((value - from) / (to - from));
  return k * k * (3 - 2 * k);
};

export const plateau = (
  value: number,
  riseFrom: number,
  riseTo: number,
  fallFrom: number,
  fallTo: number,
) => ramp(value, riseFrom, riseTo) * (1 - ramp(value, fallFrom, fallTo));

export const seededRandom = (index: number, seed: number) => {
  const v = Math.sin((index + 1) * seed) * 43758.5453;
  return v - Math.floor(v);
};
