import { TAU } from '@/lib/math';
import { HUES, LEVELS } from './ink';

type Ctx = OffscreenCanvasRenderingContext2D;

/** Glyphs a cell may take when it is matched by shape. */
const SHAPES = ' .\'`,:;-_~"^=+*/\\|()<>[]{}!ixvo#%&@';
const EXTRA = '·°01X';

/** Hangul jamo, drawn as strokes because no web font on the page has them. */
const JAMO: Record<string, (c: Ctx) => void> = {
  ㄱ: (c) => trace(c, [0.14, 0.26, 0.82, 0.26, 0.82, 0.78]),
  ㄴ: (c) => trace(c, [0.2, 0.22, 0.2, 0.74, 0.88, 0.74]),
  ㅁ: (c) => trace(c, [0.16, 0.28, 0.84, 0.28, 0.84, 0.74, 0.16, 0.74], true),
  ㅇ: (c) => ring(c, 0.51, 0.34),
  ㅎ: (c) => {
    trace(c, [0.34, 0.17, 0.66, 0.17]);
    trace(c, [0.1, 0.33, 0.9, 0.33]);
    ring(c, 0.62, 0.25);
  },
};

function trace(c: Ctx, p: number[], close = false) {
  c.beginPath();
  for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  if (close) c.closePath();
  c.stroke();
}

function ring(c: Ctx, y: number, r: number) {
  c.beginPath();
  c.ellipse(0.5, y, r, r * 0.62, 0, 0, TAU);
  c.stroke();
}

export const GLYPHS = [...SHAPES, ...EXTRA, ...Object.keys(JAMO)];
export const EMPTY = 0;
/** Not a glyph: the cell is cut out of the canvas. */
export const OPEN = 255;

const indexOf = (char: string) => Math.max(0, GLYPHS.indexOf(char));

/**
 * Characters used to fill flat areas, from sparse to dense. Each scene speaks
 * with its own: jamo in Korea, signal marks in the studio, dust in space and
 * syntax at the end.
 */
const tiers = (...rows: string[]) =>
  rows.map((row) => Uint8Array.from([...row], indexOf));

export const TEXTURES = {
  wing: tiers('.', ':·', '~=', 'vx', 'Xo', '%&'),
  hangul: tiers('·', '·ㄱㄴ', 'ㄱㄴㅇ', 'ㄴㅇㅁㅎ', 'ㅁㅇㅎ', 'ㅎㅁ'),
  signal: tiers('.', ':.', '-~', '=+', '+x', '#%'),
  dust: tiers('.', '·', '°:', '+*', 'o*', '0@'),
  code: tiers('.', ':;', '<>/', '{}=', '01[]', '#&'),
} as const;
export type Texture = keyof typeof TEXTURES;

export const SUB_X = 2;
export const SUB_Y = 4;
const SAMPLES = SUB_X * SUB_Y;

function drawGlyph(
  ctx: Ctx,
  index: number,
  x: number,
  y: number,
  w: number,
  h: number,
  family: string,
) {
  const char = GLYPHS[index];
  const jamo = JAMO[char];
  if (jamo) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(w, h);
    ctx.lineWidth = 0.13;
    jamo(ctx);
    ctx.restore();
    return;
  }
  ctx.font = `500 ${w / 0.6}px ${family}`;
  ctx.fillText(char, x + w / 2, y + h * 0.53);
}

/** Every glyph in every hue and brightness, already on the page background. */
export function buildAtlas(
  w: number,
  h: number,
  family: string,
  background: string,
  tones: string[],
): OffscreenCanvas {
  const atlas = new OffscreenCanvas(
    w * GLYPHS.length,
    h * HUES.length * LEVELS,
  );
  const ctx = atlas.getContext('2d', { alpha: false })!;
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, atlas.width, atlas.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let row = 0; row < HUES.length * LEVELS; row++) {
    const level = row % LEVELS;
    ctx.globalAlpha = 0.2 + 0.8 * (level / (LEVELS - 1)) ** 1.15;
    ctx.fillStyle = tones[Math.floor(row / LEVELS)];
    ctx.strokeStyle = ctx.fillStyle;
    for (let g = 1; g < GLYPHS.length; g++) {
      drawGlyph(ctx, g, g * w, row * h, w, h, family);
    }
  }
  return atlas;
}

/**
 * Returns a function that finds the glyph whose ink is distributed most like
 * the samples of a cell. Answers are memoised by the quantised samples.
 */
export function buildMatcher(family: string): (key: number) => number {
  const w = 16;
  const h = 32;
  const count = SHAPES.length;
  const probe = new OffscreenCanvas(w * count, h);
  const ctx = probe.getContext('2d', { willReadFrequently: true })!;
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let g = 1; g < count; g++) drawGlyph(ctx, g, g * w, 0, w, h, family);

  const { data } = ctx.getImageData(0, 0, probe.width, h);
  const shapes = new Float32Array(count * SAMPLES);
  let peak = 0;
  for (let g = 0; g < count; g++) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const sample =
          Math.floor((y * SUB_Y) / h) * SUB_X + Math.floor((x * SUB_X) / w);
        shapes[g * SAMPLES + sample] +=
          data[(y * probe.width + g * w + x) * 4 + 3];
      }
    }
  }
  for (const value of shapes) peak = Math.max(peak, value);
  for (let i = 0; i < shapes.length; i++) {
    shapes[i] = Math.min(1, (shapes[i] / peak) * 1.35);
  }

  const memo = new Uint8Array(1 << (SAMPLES * 2)).fill(OPEN);

  return (key) => {
    if (memo[key] !== OPEN) return memo[key];
    let best = 0;
    let bestError = Infinity;
    for (let g = 1; g < count; g++) {
      let error = 0;
      for (let s = 0; s < SAMPLES; s++) {
        const d = ((key >> (s * 2)) & 3) / 3 - shapes[g * SAMPLES + s];
        error += d * d;
      }
      if (error < bestError) {
        bestError = error;
        best = g;
      }
    }
    memo[key] = best;
    return best;
  };
}
