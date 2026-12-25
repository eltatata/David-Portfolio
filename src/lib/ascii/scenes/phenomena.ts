import type { Hue } from '../ink';
import type { Pen, Point } from '../pen';
import { clamp, lerp, ramp } from '../score';

/**
 * The physics. Every phenomenon is drawn in a box of 160 × 150 centred on
 * 0,0; `t` is time and `u` the scroll progress around its project.
 */
export type Phenomenon = (pen: Pen, t: number, u: number) => void;

const TAU = Math.PI * 2;

const random = (i: number, k: number) => {
  const v = Math.sin((i + 1) * k) * 43758.5453;
  return v - Math.floor(v);
};

/** Turns a point around the vertical axis and tips it towards the viewer. */
function project(x: number, y: number, z: number, spin: number, tip: number) {
  const x1 = x * Math.cos(spin) + z * Math.sin(spin);
  const z1 = z * Math.cos(spin) - x * Math.sin(spin);
  const y1 = y * Math.cos(tip) - z1 * Math.sin(tip);
  const z2 = z1 * Math.cos(tip) + y * Math.sin(tip);
  const k = 230 / (230 + z2);
  return { x: x1 * k, y: y1 * k, z: z2, k };
}

const SIDE = 4;
const ATOMS = Array.from({ length: SIDE ** 3 }, (_, i) => {
  const at = [i % SIDE, Math.floor(i / SIDE) % SIDE, Math.floor(i / SIDE ** 2)];
  const [x, y, z] = at.map((v) => (v - (SIDE - 1) / 2) * 29);
  const angle = random(i, 12.98) * TAU;
  const lift = (random(i, 78.23) - 0.5) * 2;
  const far = 70 + random(i, 37.71) * 70;
  return {
    home: [x, y, z],
    loose: [Math.cos(angle) * far, lift * 74, Math.sin(angle) * far],
    wait: random(i, 91.17) * 0.5,
    at,
  };
});
const BONDS = ATOMS.flatMap((a, i) =>
  ATOMS.flatMap((b, j) => {
    const steps = a.at.reduce((sum, v, k) => sum + Math.abs(v - b.at[k]), 0);
    return j > i && steps === 1 ? [[i, j] as const] : [];
  }),
);

/** Loose particles that settle into a crystal: noise becoming structure. */
const crystal: Phenomenon = (pen, t, u) => {
  const order = ramp(u, 0.16, 0.5);
  const spin = t * 0.22 + u * 1.5;
  const atoms = ATOMS.map(({ home, loose, wait }, i) => {
    const k = ramp(order, wait, wait + 0.5);
    const shake = (1 - k) * 5;
    const [x, y, z] = home.map((v, axis) => {
      const drift = Math.sin(t * 0.8 + i * 1.7 + axis * 2.1) * shake;
      return lerp(loose[axis], v, k) + drift;
    });
    return { ...project(x, y, z, spin, 0.42), k };
  });
  for (const [i, j] of BONDS) {
    const a = atoms[i];
    const b = atoms[j];
    const bound = Math.min(a.k, b.k);
    if (bound < 0.92) continue;
    const near = clamp(0.62 - (a.z + b.z) / 260);
    pen.line(
      [
        [a.x, a.y],
        [b.x, b.y],
      ],
      'green',
      near * 0.72,
      0.45,
    );
  }
  for (const { x, y, z, k } of atoms.sort((a, b) => b.z - a.z)) {
    const near = clamp(0.75 - z / 150, 0.25, 1);
    const settled = k > 0.92;
    pen.disc(x, y, 3 + near * 2.4, 'bone', 0);
    pen.disc(x, y, 2.4 + near * 2.4, settled ? 'bone' : 'ion', near);
  }
};

const TRACKS = Array.from({ length: 26 }, (_, i) => ({
  angle: random(i, 45.16) * TAU,
  bend: (random(i, 23.42) - 0.5) * 3.4,
  reach: 0.55 + random(i, 67.9) * 0.55,
  hue: (['amber', 'ion', 'amber', 'bone', 'vermilion'] as const)[i % 5],
}));

/** Cross-section of a collider: two beams, one event, tracks in a magnet. */
const collider: Phenomenon = (pen, t, u) => {
  // One event per scroll through the stop, and an echo every few seconds.
  const shot = u < 0.34 ? ramp(u, 0.08, 0.34) : 1 + ((t * 0.22) % 1);
  const approach = clamp(shot);
  const burst = shot >= 1 ? ramp(shot - 1, 0, 0.35) : 0;
  const ageing = shot >= 1 ? ramp(shot - 1, 0.75, 1) : 0;

  for (const [r, segments, value] of [
    [70, 24, 0.75],
    [57, 16, 0.5],
    [43, 12, 0.42],
  ] as const) {
    pen.arc(0, 0, r, r, 'ion', value, 0.6);
    pen.arc(0, 0, r - 7, r - 7, 'ion', value * 0.6, 0.4);
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * TAU + 0.08;
      const hit =
        burst > r / 78 &&
        TRACKS.some(
          (track) =>
            track.reach * 74 > r - 6 &&
            Math.abs(
              ((a - track.angle - track.bend * 0.5 + TAU * 2) % TAU) - 0.1,
            ) < 0.14,
        );
      const p = (radius: number): Point => [
        Math.cos(a) * radius,
        Math.sin(a) * radius,
      ];
      pen.line(
        [p(r - 7), p(r)],
        hit ? 'amber' : 'ion',
        hit ? 1 - ageing * 0.6 : value * 0.8,
        hit ? 1.6 : 0.5,
      );
    }
  }
  pen.arc(0, 0, 13, 13, 'bone', 0.5, 0.5);

  // The two beams, made of bunches.
  for (const side of [-1, 1]) {
    pen.line(
      [
        [side * 80, 0],
        [side * 13, 0],
      ],
      'bone',
      0.26,
      0.4,
    );
    for (let i = 0; i < 5; i++) {
      const far = lerp(84 + i * 7, i * 3, approach ** 1.6);
      if (burst > 0 || far > 82) continue;
      pen.disc(side * far, 0, 2.8, side < 0 ? 'amber' : 'vermilion', 1);
    }
  }

  if (burst <= 0) return;
  for (const { angle, bend, reach, hue } of TRACKS) {
    const points: Point[] = [];
    const steps = 18;
    for (let i = 0; i <= steps * burst; i++) {
      const k = i / steps;
      const a = angle + bend * k * 0.5;
      points.push([Math.cos(a) * k * reach * 74, Math.sin(a) * k * reach * 74]);
    }
    pen.line(points, hue, 1 - ageing * 0.75, 0.7);
  }
  const flash = 1 - ramp(burst, 0.1, 0.9);
  pen.disc(0, 0, 4 + flash * 13, 'bone', 1 - ageing * 0.4);
};

/**
 * Black hole: accretion disc seen almost edge-on, its far side lifted over
 * the shadow by the lens, on a calendar grid that bends towards it.
 */
const blackHole: Phenomenon = (pen, t, u) => {
  const mass = ramp(u, 0.1, 0.42);
  const shadow = 23 * mass;
  const tilt = 0.2;

  // A page of a calendar: seven by five, pulled in by the mass.
  const pull = (x: number, y: number): Point => {
    const r = Math.hypot(x, y) + 0.001;
    const sink = (mass * 620) / (r + 10);
    const k = Math.max(0, r - sink) / r;
    const swirl = (mass * 16) / (r + 14);
    const c = Math.cos(swirl);
    const s = Math.sin(swirl);
    return [(x * c - y * s) * k, (x * s + y * c) * k];
  };
  const W = 78;
  const H = 72;
  const lines: Point[][] = [];
  for (let i = 0; i <= 7; i++) {
    const x = -W + (i / 7) * W * 2;
    lines.push(
      Array.from({ length: 41 }, (_, k) => pull(x, -H + (k / 40) * H * 2)),
    );
  }
  for (let i = 0; i <= 5; i++) {
    const y = -H + (i / 5) * H * 2;
    lines.push(
      Array.from({ length: 41 }, (_, k) => pull(-W + (k / 40) * W * 2, y)),
    );
  }
  for (const line of lines) pen.line(line, 'ion', 0.36, 0.45);
  if (mass <= 0.02) return;

  // Brightness of a point of the disc: hot inside, beamed on one side.
  const glow = (angle: number, k: number) => {
    const beam = 0.74 - 0.26 * Math.cos(angle);
    const clump =
      0.82 + 0.18 * Math.sin(angle * 5 - t * (3.2 - k * 1.6) + k * 9);
    return clamp((1.12 - k * 0.72) * beam * clump) * mass;
  };
  const hueAt = (k: number): Hue =>
    k < 0.16 ? 'bone' : k < 0.72 ? 'amber' : 'vermilion';

  const RINGS = 11;
  const disc = (from: number, to: number) => {
    for (let i = RINGS - 1; i >= 0; i--) {
      const k = i / (RINGS - 1);
      const r = shadow * (1.34 + k * 2.1);
      const step = (to - from) / 20;
      for (let a = from; a < to - 0.001; a += step) {
        pen.arc(
          0,
          0,
          r,
          r * tilt,
          hueAt(k),
          glow(a + step / 2, k),
          1.1,
          a,
          a + step + 0.02,
        );
      }
    }
  };

  // Far half of the disc, then its image bent above and below the shadow.
  disc(Math.PI, TAU);
  pen.disc(0, 0, shadow * 1.18, 'bone', 0);
  for (let i = 6; i >= 0; i--) {
    const k = i / 6;
    const r = shadow * (1.22 + k * 0.62);
    const steps = 22;
    for (let s = 0; s < steps; s++) {
      const a = Math.PI + (s / steps) * Math.PI;
      const b = a + Math.PI / steps + 0.03;
      pen.arc(0, 0, r, r * 0.96, hueAt(k), glow(a, k) * 0.95, 1, a, b);
      if (k < 0.45) {
        const low = glow(a, k) * 0.5;
        pen.arc(
          0,
          0,
          r * 0.97,
          r * 0.9,
          'amber',
          low,
          0.7,
          a - Math.PI,
          b - Math.PI,
        );
      }
    }
  }
  pen.disc(0, 0, shadow, 'bone', 0);
  pen.arc(0, 0, shadow * 1.05, shadow * 1.05, 'bone', mass, 0.7);
  disc(0, Math.PI);
};

const PLANETS: {
  r: number;
  size: number;
  speed: number;
  phase: number;
  hue: Hue;
  moons?: number;
  ring?: boolean;
}[] = [
  { r: 24, size: 3, speed: 1.1, phase: 0.4, hue: 'bone' },
  { r: 38, size: 4.6, speed: 0.72, phase: 2.3, hue: 'green', moons: 1 },
  { r: 54, size: 3.8, speed: 0.5, phase: 4.4, hue: 'vermilion' },
  { r: 72, size: 7.4, speed: 0.32, phase: 5.75, hue: 'amber', ring: true },
  { r: 92, size: 5.2, speed: 0.22, phase: 2.75, hue: 'ion', moons: 2 },
];
const ORBIT_TILT = 0.52;

/** Orbits: every body on its own track, all of them on time. */
const orbits: Phenomenon = (pen, t, u) => {
  const unfold = ramp(u, 0.08, 0.4);
  const { ctx } = pen;
  ctx.save();
  ctx.rotate(-0.2);
  ctx.scale(0.86, 0.86);

  const bodies = PLANETS.map((planet, i) => {
    const grown = ramp(unfold, i * 0.12, 0.45 + i * 0.12);
    const angle = planet.phase + t * planet.speed * 0.5 + u * planet.speed * 5;
    const r = planet.r * grown;
    return {
      ...planet,
      grown,
      angle,
      at: [Math.cos(angle) * r, Math.sin(angle) * r * ORBIT_TILT] as Point,
    };
  });

  for (const { r, grown, hue, angle } of bodies) {
    pen.arc(0, 0, r * grown, r * grown * ORBIT_TILT, 'bone', 0.5, 0.45);
    // The stretch just travelled stays lit.
    for (let k = 0; k < 6; k++) {
      const to = angle - k * 0.14;
      pen.arc(
        0,
        0,
        r * grown,
        r * grown * ORBIT_TILT,
        hue,
        0.85 * (1 - k / 6),
        0.7,
        to - 0.15,
        to,
      );
    }
  }

  const drawBody = ({
    at,
    size,
    hue,
    grown,
    moons,
    ring,
    angle,
  }: (typeof bodies)[number]) => {
    const [x, y] = at;
    const s = size * grown;
    pen.disc(x, y, s + 1.4, 'bone', 0);
    pen.disc(x, y, s, hue, 0.95);
    pen.disc(x + s * 0.3, y + s * 0.25, s * 0.55, hue, 0.55);
    if (ring) pen.arc(x, y, s * 2, s * 0.6, 'bone', 0.9, 0.6, 0, TAU, 0.3);
    for (let m = 0; m < (moons ?? 0); m++) {
      const a = angle * 5 + m * 2.6;
      const d = s * (2 + m * 0.7);
      pen.disc(
        x + Math.cos(a) * d,
        y + Math.sin(a) * d * 0.6,
        1.5,
        'bone',
        0.9,
      );
    }
  };
  for (const body of bodies) if (body.at[1] < 0) drawBody(body);

  const pulse = 1 + 0.05 * Math.sin(t * 2);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + t * 0.1;
    pen.line(
      [
        [Math.cos(a) * 12, Math.sin(a) * 12],
        [Math.cos(a) * 16 * pulse, Math.sin(a) * 16 * pulse],
      ],
      'amber',
      0.7,
      0.6,
    );
  }
  pen.disc(0, 0, 10 * pulse, 'amber', 1);
  pen.disc(0, 0, 6, 'bone', 1);
  for (const body of bodies) if (body.at[1] >= 0) drawBody(body);
  ctx.restore();
};

/** One per project, in the order of the page. */
export const PHENOMENA: Phenomenon[] = [crystal, collider, blackHole, orbits];
