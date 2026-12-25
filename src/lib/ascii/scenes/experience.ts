import { clamp, lerp, ramp, TAU } from '@/lib/math';
import type { Engine } from '../engine';
import type { Hue } from '../ink';
import type { Box, Pen, Point } from '../pen';
import {
  cameraAt,
  EXPERIENCE,
  EXPERIENCE_END as END,
  stopProgress,
} from '../score';
import { dust } from './dust';
import {
  drums,
  modular,
  oscilloscope,
  recorder,
  synth,
  vocoder,
  type Instrument,
} from './instruments';
import { WAVES, waveAt } from './waves';

interface Station {
  draw: Instrument;
  /** Where its characters go when it lets go of them. */
  exit: (px: number, py: number, place: Box) => [number, number];
  /** How it sounds in the air around it. Some are dry. */
  echo?: {
    hue: Hue;
    /** Radius multiplier for an angle: the shape of the wave front. */
    shape: (angle: number, ring: number, time: number) => number;
  };
}

/** One per role, in the order of the page. */
const STUDIO: Station[] = [
  {
    draw: synth,
    // The keys drop, the panel barely.
    exit: (_, py, p) => [0, p.h * (0.2 + (py - p.y) / p.h)],
    echo: {
      hue: 'plum',
      shape: (a, k, t) =>
        1 + 0.06 * Math.sin(a * 5 + t * 0.6 + k) + 0.03 * Math.sin(a * 9 - t),
    },
  },
  {
    draw: oscilloscope,
    // A tube that switches off: everything falls into one bright line.
    exit: (px, py, p) => [
      (px - p.x - p.w / 2) * 0.9,
      (p.y + p.h / 2 - py) * 2.2,
    ],
  },
  {
    draw: modular,
    // Cables pulled out upwards.
    exit: (px, _, p) => [(px - p.x - p.w / 2) * 0.3, -p.h * 0.9],
    echo: {
      hue: 'plum',
      // Petals, turning slowly.
      shape: (a, k, t) => 0.86 + 0.2 * Math.abs(Math.sin(a * 3 + t * 0.2 + k)),
    },
  },
  {
    draw: drums,
    // A hit: straight out from the centre.
    exit: (px, py, p) => [
      (px - p.x - p.w / 2) * 1.6,
      (py - p.y - p.h / 2) * 1.6,
    ],
    echo: {
      hue: 'vermilion',
      // Square fronts, like the pads.
      shape: (a) =>
        0.94 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)), 0.74),
    },
  },
  {
    draw: vocoder,
    // Breath: carried sideways, further the higher it is.
    exit: (_, py, p) => [p.w * (0.3 + (1 - (py - p.y) / p.h) * 0.8), 0],
  },
  {
    draw: recorder,
    exit: (_, py, p) => [p.w * 0.4, (py - p.y - p.h / 2) * 0.6],
  },
];

/** Room for an instrument, slightly larger than its own box. */
const BOX_W = 172;
const BOX_H = 124;

/** Distance between instruments, as a fraction of the screen width. */
const spacing = (engine: Engine) =>
  engine.width * (engine.compact ? 1.1 : 0.74);

/** The cable: hangs between instruments and carries what they play. */
function cable(engine: Engine, pen: Pen, camera: number, converge: number) {
  const { width, time, compact } = engine;
  const box = engine.roomIn(engine.boxes.experience);
  const centre = box.x + box.w / 2;
  const gap = spacing(engine);
  const port = box.y + box.h * 0.5;
  const sag = box.h * (compact ? 0.16 : 0.3);

  const hang = (x: number) => {
    const world = (x - centre) / gap + camera;
    const between = world - Math.floor(world);
    const pulse = ((world * 1.5 - time * 0.55) % 1) + 1;
    const packet = Math.exp(-(((pulse % 1) - 0.5) ** 2) * 60);
    return (
      port +
      sag * 4 * between * (1 - between) +
      Math.sin(x * 0.09 + time * 7) * packet * box.h * 0.055
    );
  };

  // The cable plugs into one side of an instrument and leaves by the other.
  const half = 80 * Math.min(box.w / BOX_W, box.h / BOX_H);
  const behind = (x: number) => {
    const world = (x - centre) / gap + camera;
    const stop = clamp(Math.round(world), 0, STUDIO.length - 1);
    return Math.abs(world - stop) * gap < half;
  };

  // The green one stays, so it goes on top of the others as they join it.
  for (const i of [0, 1, 3, 2]) {
    if (converge >= 1 && i !== 2) continue;
    const { hue } = WAVES[i];
    const own = ramp(converge, i * 0.08, 0.7 + i * 0.1);
    let points: Point[] = [];
    for (let x = -pen.cell; x <= width + pen.cell; x += pen.cell) {
      if (own >= 1 && behind(x)) {
        pen.line(points, hue, 0.85, 0.6);
        points = [];
        continue;
      }
      points.push([x, lerp(waveAt(engine, i, x), hang(x), own)]);
    }
    pen.line(points, hue, 0.85, 0.6);
  }
}

/** Rings of sound that leave the instrument and die in the dark. */
function echoes(engine: Engine, pen: Pen, x: number, i: number, power: number) {
  const { echo } = STUDIO[i];
  if (!echo) return;
  const { time } = engine;
  const box = engine.roomIn(engine.boxes.experience);
  const cy = box.y + box.h / 2;
  for (let k = 0; k < 4; k++) {
    const at = (k + ((time * 0.16) % 1)) / 4;
    const r = box.w * (0.42 + at * 0.4);
    const points: Point[] = [];
    for (let n = 0; n <= 90; n++) {
      const a = (n / 90) * TAU;
      const reach = r * echo.shape(a, k, time);
      points.push([x + Math.cos(a) * reach, cy + Math.sin(a) * reach * 0.72]);
    }
    pen.line(points, echo.hue, power * 0.5 * (1 - at) * (at * 3 + 0.2), 0.5);
  }
}

/** The tape of the last machine, let loose: a spiral that fills the dark. */
function tape(engine: Engine, pen: Pen, length: number) {
  const { width, height, time } = engine;
  const box = engine.roomIn(engine.boxes.experience);
  const cx = box.x + box.w * 0.5;
  const cy = box.y + box.h * 0.4;
  const turns = 5;
  const steps = 420;
  const points: Point[] = [];
  for (let i = 0; i <= steps * length; i++) {
    const k = i / steps;
    const a = k * turns * TAU - time * 0.5;
    const r = (0.05 + k ** 1.3) * Math.max(width, height) * 0.7;
    const ripple = 1 + 0.03 * Math.sin(k * 60 + time * 3);
    points.push([
      cx + Math.cos(a) * r * ripple,
      cy + Math.sin(a) * r * 0.62 * ripple,
    ]);
  }
  pen.line(points, 'amber', 0.9, 0.8);
}

/**
 * The studio: a sideways journey past six instruments, all wired to the same
 * cable. Each one assembles out of loose characters as it arrives.
 */
export function experience(engine: Engine, x: number) {
  const { time } = engine;
  const box = engine.roomIn(engine.boxes.experience);
  const camera = cameraAt(x, EXPERIENCE);
  const converge = ramp(x, 0, EXPERIENCE.intro);
  const gap = spacing(engine);
  const out = clamp((x - END) / EXPERIENCE.out);

  if (out > 0) {
    const last = STUDIO[STUDIO.length - 1];
    const spool = engine.paint('signal', (pen) =>
      tape(engine, pen, ramp(out, 0, 0.55)),
    );
    if (out > 0.5) {
      const space = engine.paint('dust', (pen) => dust(pen, engine, 0));
      engine.morph(spool, space, ramp(out, 0.5, 1), 0.06);
      return;
    }
    engine.show(spool);
    const machine = engine.paint('signal', (pen) =>
      pen.fit(box, BOX_W, BOX_H, () => last.draw(pen, time, 1)),
    );
    engine.scatter(
      machine,
      () => ramp(out, 0.05, 0.5),
      (px, py) => last.exit(px, py, box),
    );
    return;
  }

  engine.show(
    engine.paint('signal', (pen) => {
      cable(engine, pen, camera, converge);
      const near = Math.round(camera);
      const calm = 1 - ramp(Math.abs(camera - near), 0.1, 0.4);
      if (near >= 0 && calm > 0) {
        const centre = box.x + box.w / 2 + (near - camera) * gap;
        echoes(engine, pen, centre, near, calm);
      }
    }),
  );

  STUDIO.forEach(({ draw, exit }, i) => {
    const distance = i - camera;
    if (Math.abs(distance) > 0.92) return;
    const place = { ...box, x: box.x + distance * gap };
    const grid = engine.paint('signal', (pen) =>
      pen.fit(place, BOX_W, BOX_H, () =>
        draw(pen, time, stopProgress(x, i, EXPERIENCE)),
      ),
    );
    // It leaves faster than it comes: the text next to it is still going.
    const loose =
      distance > 0 ? ramp(distance, 0.14, 0.9) : ramp(-distance, 0.05, 0.55);
    if (loose <= 0) {
      engine.show(grid);
      return;
    }
    // The side that is entering or leaving the screen goes first.
    const side = Math.sign(distance);
    engine.scatter(
      grid,
      (px) => {
        const edge = clamp(((px - place.x) / place.w - 0.5) * side + 0.5);
        return loose * (0.75 + 0.6 * edge);
      },
      (px, py) => exit(px, py, place),
    );
  });
}
