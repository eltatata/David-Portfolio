import { clamp, lerp, ramp } from '@/lib/math';
import type { Engine } from '../engine';
import { ink, type Hue } from '../ink';
import type { Pen, Point } from '../pen';
import { ABOUT, LENGTH } from '../score';
import { WAVES, waveAt } from './waves';

/** Rounded, layered peaks, like the ones in Korean ink landscapes. */
function ridge(u: number, seed: number) {
  const peak = (f: number, s: number) => 1 - Math.abs(Math.sin(u * f + s));
  return (
    0.66 * peak(1.9, seed) ** 1.25 +
    0.3 * peak(4.7, seed * 2.3) ** 1.15 +
    0.05 * Math.sin(u * 15 + seed * 5)
  );
}

interface Layer {
  /** Crest height and base, as fractions of the landscape height. */
  base: number;
  rise: number;
  seed: number;
  hue: Hue;
  crest: number;
  body: number;
  /** How much it slides with the scroll. */
  depth: number;
}

const LAYERS: Layer[] = [
  {
    base: 0.42,
    rise: 0.44,
    seed: 0.7,
    hue: 'jade',
    crest: 0.5,
    body: 0.36,
    depth: 0.04,
  },
  {
    base: 0.62,
    rise: 0.4,
    seed: 2.1,
    hue: 'jade',
    crest: 0.72,
    body: 0.5,
    depth: 0.08,
  },
  {
    base: 0.84,
    rise: 0.34,
    seed: 4.4,
    hue: 'green',
    crest: 0.9,
    body: 0.56,
    depth: 0.14,
  },
  {
    base: 1.02,
    rise: 0.26,
    seed: 5.3,
    hue: 'green',
    crest: 1,
    body: 0.6,
    depth: 0.24,
  },
];

/** Namsan tower: mast, observation deck and shaft, 0 at the foot. */
function tower(pen: Pen) {
  pen.line(
    [
      [0, -100],
      [0, -72],
    ],
    'vermilion',
    0.95,
    0.7,
  );
  pen.fill(
    [
      [-3, -74],
      [3, -74],
      [3, -64],
      [-3, -64],
    ],
    'bone',
    0.8,
  );
  pen.fill(
    [
      [-14, -65],
      [14, -65],
      [11, -55],
      [-11, -55],
    ],
    'bone',
    1,
  );
  pen.fill(
    [
      [-9, -54],
      [9, -54],
      [6, -46],
      [-6, -46],
    ],
    'amber',
    0.95,
  );
  pen.fill(
    [
      [-3, -47],
      [3, -47],
      [4, 4],
      [-4, 4],
    ],
    'bone',
    0.62,
  );
}

/** The low skyline of Seoul: dark blocks with a few lit windows. */
function skyline(pen: Pen, width: number, time: number) {
  const step = pen.cell * 4;
  const count = Math.floor(width / step);
  for (let i = 0; i < count; i++) {
    const n = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
    const m = Math.abs(Math.sin(i * 78.233) * 12543.123) % 1;
    const centre = 1 - Math.abs(i / count - 0.5) * 1.3;
    const h = pen.cell * (3 + 11 * n * centre);
    const x = i * step;
    pen.fill(
      [
        [x, 0],
        [x, -h],
        [x + step * 0.8, -h],
        [x + step * 0.8, 0],
      ],
      'bone',
      0.16 + 0.12 * m,
    );
    pen.line(
      [
        [x, -h],
        [x + step * 0.8, -h],
      ],
      'bone',
      0.5,
      0.5,
    );
    if (n > 0.35 && Math.sin(time * 0.5 + i * 3) > -0.6) {
      pen.rect(
        x + step * 0.25,
        -h + pen.cell * 2.4,
        pen.cell * 0.9,
        pen.cell * 1.6,
        'amber',
        0.9,
      );
    }
  }
}

/** The tallest tower in Seoul: a tapered needle split at the top. */
function needle(pen: Pen, height: number) {
  const w = height * 0.13;
  pen.path(
    (c) => {
      c.moveTo(-w, 0);
      c.quadraticCurveTo(-w * 0.85, -height * 0.6, -w * 0.2, -height);
      c.lineTo(0, -height * 0.9);
      c.lineTo(w * 0.2, -height);
      c.quadraticCurveTo(w * 0.85, -height * 0.6, w, 0);
    },
    'bone',
    { fill: 0.3, stroke: 0.75, width: 0.5 },
  );
}

const EAVE_WIDTH = 92;

const eave = (u: number) => 9 - 13 * Math.abs(u) ** 2.6;

const roofRidge = (u: number): Point => [u * 50, -39 + 5 * (1 - u * u)];

function stoneBase(pen: Pen) {
  pen.fill(
    [
      [-78, 62],
      [78, 62],
      [84, 74],
      [-84, 74],
    ],
    'bone',
    0.3,
  );
  pen.line(
    [
      [-78, 62],
      [78, 62],
    ],
    'bone',
    0.8,
    0.6,
  );
  pen.line(
    [
      [-84, 74],
      [84, 74],
    ],
    'bone',
    0.6,
    0.6,
  );
  pen.fill(
    [
      [-13, 62],
      [13, 62],
      [18, 74],
      [-18, 74],
    ],
    'bone',
    0.5,
  );
}

/** The room behind the red columns, with paper doors. */
function room(pen: Pen) {
  pen.rect(-66, 20, 132, 42, 'bone', 0);
  for (let i = 0; i < 5; i++) {
    const x = -61 + i * 25.6;
    pen.panel(x, 28, 19.6, 33, 'amber', 0.55, i === 2 ? 0.34 : 0.16, 0, 0.4);
    pen.line(
      [
        [x + 9.8, 28],
        [x + 9.8, 61],
      ],
      'amber',
      0.5,
      0.35,
    );
    pen.line(
      [
        [x, 42],
        [x + 19.6, 42],
      ],
      'amber',
      0.45,
      0.35,
    );
  }
  for (let i = 0; i < 6; i++) {
    const x = -66 + i * 26.4;
    pen.rect(x - 2.6, 18, 5.2, 45, 'vermilion', 1);
  }
}

/** Dancheong: painted beam and rafter ends. */
function paintedBeam(pen: Pen) {
  pen.rect(-74, 10, 148, 11, 'jade', 0.62);
  for (let i = 0; i < 19; i++) {
    const x = -71 + i * 7.9;
    pen.rect(x - 1.8, 11, 3.6, 9, i % 2 ? 'vermilion' : 'amber', 0.95);
  }
}

function tiledRoof(pen: Pen) {
  const { ctx } = pen;
  const edge: Point[] = [];
  for (let i = 0; i <= 24; i++) {
    const u = (i / 24) * 2 - 1;
    edge.push([u * EAVE_WIDTH, eave(u)]);
  }
  ctx.beginPath();
  ctx.moveTo(-50, -39);
  ctx.quadraticCurveTo(-58, -15, -EAVE_WIDTH, eave(-1));
  for (const [x, y] of edge) ctx.lineTo(x, y);
  ctx.quadraticCurveTo(58, -15, 50, -39);
  ctx.quadraticCurveTo(0, -31, -50, -39);
  ctx.fillStyle = ink('jade', 0.38);
  ctx.fill();

  for (let i = -8; i <= 8; i++) {
    const u = i / 8;
    const [tx, ty] = roofRidge(u);
    pen.path(
      (c) => {
        c.moveTo(tx, ty);
        c.quadraticCurveTo(
          lerp(tx, u * EAVE_WIDTH, 0.32),
          -13,
          u * EAVE_WIDTH,
          eave(u) - 1,
        );
      },
      'bone',
      { stroke: 0.55, width: 0.42 },
    );
  }
  pen.line(edge, 'bone', 1, 1);
  pen.line(
    edge.slice(2, -2).map(([x, y]) => [x * 0.97, y + 4.5]),
    'green',
    0.9,
    0.7,
  );

  const crown: Point[] = [];
  for (let i = 0; i <= 12; i++) crown.push(roofRidge((i / 12) * 2 - 1));
  pen.line(crown, 'bone', 1, 1.3);
  for (const side of [-1, 1]) {
    pen.fill(
      [
        [side * 47, -37],
        [side * 55, -47],
        [side * 54, -35],
      ],
      'bone',
      1,
    );
  }
}

function lantern(pen: Pen, time: number) {
  const sway = Math.sin(time * 0.9) * 1.6;
  pen.line(
    [
      [0, 21],
      [sway * 0.5, 27],
    ],
    'bone',
    0.6,
    0.4,
  );
  pen.disc(sway, 32, 5, 'vermilion', 1);
}

/**
 * A palace pavilion: tiled roof with raised corners, a dancheong band under
 * the eaves and red columns on a stone base. Box of 200 × 130.
 */
function hanok(pen: Pen, time: number) {
  stoneBase(pen);
  room(pen);
  paintedBeam(pen);
  tiledRoof(pen);
  lantern(pen, time);
}

function landscape(engine: Engine, pen: Pen, sound: number, shift: number) {
  const { width, height, time, compact } = engine;
  const box = engine.boxes.about;
  // The pavilion stands on the nearest ridge, at the bottom of its box.
  const ground = box.y + box.h;
  const tall = compact
    ? Math.max(box.h * 1.15, 150)
    : Math.max(box.h * 1.1, height * 0.62);
  const top = ground - tall;
  const { ctx } = pen;

  LAYERS.forEach((layer, index) => {
    const own = clamp(sound * 1.5 - index * 0.16);
    const travel = shift * layer.depth * width * 1.4;
    const points: Point[] = [];
    const crestAt = (x: number) => {
      const u = (x + travel) / Math.max(width * 0.42, 300);
      const land =
        top + tall * (layer.base - layer.rise * ridge(u, layer.seed));
      if (own <= 0) return land;
      return lerp(land, waveAt(engine, index, x), own);
    };
    const peakNear = (x: number) => {
      let best = x;
      for (let dx = -width * 0.03; dx <= width * 0.03; dx += pen.cell) {
        if (crestAt(x + dx) < crestAt(best)) best = x + dx;
      }
      return best;
    };
    for (let x = -pen.cell; x <= width + pen.cell; x += pen.cell) {
      points.push([x, crestAt(x)]);
    }

    const hue = own > 0.5 ? WAVES[index].hue : layer.hue;
    const depth = tall * 0.34;
    if (own < 1) {
      // Bright at the crest and lost in mist below, over whatever is behind.
      const mist = ctx.createLinearGradient(
        0,
        top + tall * (layer.base - layer.rise),
        0,
        top + tall * layer.base + depth * 0.5,
      );
      mist.addColorStop(0, ink(layer.hue, layer.body * (1 - own)));
      mist.addColorStop(1, ink(layer.hue, 0));
      ctx.globalAlpha = 1 - own;
      ctx.beginPath();
      for (const [x, y] of points) ctx.lineTo(x, y);
      ctx.lineTo(width, height + 40);
      ctx.lineTo(0, height + 40);
      ctx.fillStyle = mist;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    pen.line(points, hue, lerp(layer.crest, 0.9, own), 0.55);

    if (index === 1 && own < 0.6) {
      // Seoul sits between the second ridge and the third.
      const calm = 1 - own / 0.6;
      const tx = peakNear(compact ? width * 0.11 : box.x - box.w * 0.09);
      const foot = crestAt(tx) + 6;
      // Its mast has to fit under the headline.
      const size = Math.min(tall * (compact ? 0.46 : 0.36), foot - box.y);
      pen.at(tx, foot, (size * calm) / 100, () => tower(pen));
      const span = compact ? width * 0.62 : width * 0.4;
      pen.at(
        tx - span * 0.36,
        top + tall * 0.6 + tall * 0.2 * (1 - calm),
        1,
        () => {
          skyline(pen, span, time);
          if (!compact)
            pen.at(span * 0.49, 0, 1, () => needle(pen, tall * 0.27));
        },
      );
    }
  });
}

/**
 * Korea. The ridges, the tower and the pavilion hold still while the text is
 * read; then the land starts to vibrate and ends up as the waveforms that
 * open the studio.
 */
export function about(engine: Engine, x: number) {
  const out = clamp((x - ABOUT.hold) / ABOUT.out);
  // On a phone the pavilion steps aside to leave the tower in sight.
  const slot = engine.boxes.about;
  const aside = engine.compact ? slot.w * 0.17 : 0;
  const box = { ...slot, x: slot.x + aside, w: slot.w - aside };
  const drift = x / LENGTH.about;

  engine.show(
    engine.paint('hangul', (pen) =>
      landscape(engine, pen, ramp(out, 0.12, 0.95), drift),
    ),
  );

  const gone = ramp(out, 0.02, 0.62);
  // On a very short screen the text leaves room for the land only.
  if (gone >= 1 || box.h < 64) return;
  const house = engine.paint('hangul', (pen) =>
    pen.fit(box, 208, 136, () =>
      pen.at(0, -8, 1 + drift * 0.18, () => {
        hanok(pen, engine.time);
      }),
    ),
  );
  if (gone <= 0) {
    engine.show(house);
    return;
  }
  engine.scatter(
    house,
    (px) => gone * 1.5 - 0.5 * clamp(1 - (px - box.x) / box.w),
    () => [-engine.width * 0.35, -engine.height * 0.06],
  );
}
