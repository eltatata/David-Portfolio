import type { Hue } from '../ink';
import type { Pen, Point } from '../pen';
import { clamp, lerp, ramp } from '../score';

/**
 * The studio. Every instrument is drawn in a box of 160 × 110 centred on 0,0
 * and plays itself: `t` is time and `u` the scroll progress around its stop.
 */
export type Instrument = (pen: Pen, t: number, u: number) => void;

const TAU = Math.PI * 2;
const HALF_TURN = Math.PI * 0.75;

function knob(
  pen: Pen,
  x: number,
  y: number,
  r: number,
  turn: number,
  hue: Hue = 'bone',
) {
  const angle = -Math.PI / 2 + lerp(-HALF_TURN, HALF_TURN, clamp(turn));
  pen.disc(x, y, r, 'bone', 0);
  pen.arc(x, y, r, r, 'bone', 0.7, 0.5);
  pen.line(
    [
      [x, y],
      [x + Math.cos(angle) * r * 0.9, y + Math.sin(angle) * r * 0.9],
    ],
    hue,
    1,
    0.7,
  );
}

const wobble = (t: number, seed: number) =>
  0.5 + 0.4 * Math.sin(t * 0.6 + seed * 2.4);

/** Polyphonic synthesizer: panel of knobs over a keyboard that plays. */
const synth: Instrument = (pen, t, u) => {
  const back = -44;
  const panel = 2;
  const front = 46;
  pen.fill(
    [
      [-70, back],
      [70, back],
      [76, panel],
      [-76, panel],
    ],
    'bone',
    0,
  );
  pen.fill(
    [
      [-76, panel],
      [76, panel],
      [80, front],
      [-80, front],
    ],
    'bone',
    0,
  );
  pen.line(
    [
      [-70, back],
      [70, back],
      [80, front],
      [-80, front],
      [-70, back],
    ],
    'bone',
    0.9,
    0.8,
  );
  // Wooden cheeks.
  for (const side of [-1, 1]) {
    pen.fill(
      [
        [side * 70, back],
        [side * 76, back],
        [side * 86, front + 4],
        [side * 80, front + 4],
      ],
      'amber',
      0.62,
    );
  }

  pen.panel(-20, back + 6, 40, 15, 'amber', 0.8, 0, 0, 0.5);
  const trace: Point[] = [];
  for (let i = 0; i <= 20; i++) {
    trace.push([
      -18 + i * 1.8,
      back + 13.5 + Math.sin(i * 0.8 + t * 4) * 4.5 * Math.sin((i / 20) * 3.14),
    ]);
  }
  pen.line(trace, 'amber', 1, 0.7);
  for (let i = 0; i < 4; i++) {
    knob(pen, -61 + i * 11, back + 11, 4.2, wobble(t + u * 6, i), 'plum');
    knob(pen, 29 + i * 11, back + 11, 4.2, wobble(t + u * 6, i + 5), 'green');
  }
  for (let i = 0; i < 16; i++) {
    const x = -62 + i * 8.3;
    const level = wobble(t * 1.4 + u * 8, i * 0.7);
    pen.line(
      [
        [x, back + 25],
        [x, panel - 5],
      ],
      'bone',
      0.32,
      0.4,
    );
    pen.rect(
      x - 2,
      lerp(panel - 7, back + 25, level),
      4,
      3.4,
      i % 4 ? 'bone' : 'plum',
      0.95,
    );
  }

  const keys = 14;
  const key = (i: number, y: number): number => {
    const w = lerp(152, 160, (y - panel) / (front - panel));
    return -w / 2 + (i / keys) * w;
  };
  const chord = [0, 4, 7, 9, 12, 9, 7, 4];
  const step = Math.floor(t * 3 + u * 16);
  const pressed = [chord[step % 8] + 2, chord[(step + 3) % 8]];
  for (let i = 0; i < keys; i++) {
    const down = pressed.includes(i);
    pen.fill(
      [
        [key(i, panel), panel],
        [key(i + 1, panel), panel],
        [key(i + 1, front), front],
        [key(i, front), front],
      ],
      down ? 'amber' : 'bone',
      down ? 1 : 0.72,
    );
    pen.line(
      [
        [key(i, panel), panel],
        [key(i, front), front],
      ],
      'bone',
      0,
      0.6,
    );
  }
  for (let i = 1; i < keys; i++) {
    if ([0, 3].includes(i % 7)) continue;
    const x = key(i, panel);
    pen.rect(x - 3.2, panel, 6.4, 23, 'bone', 0);
  }
  pen.line(
    [
      [-76, panel],
      [76, panel],
    ],
    'green',
    0.9,
    0.7,
  );
};

/** Oscilloscope: a sine that folds into a square and then a Lissajous. */
const oscilloscope: Instrument = (pen, t, u) => {
  pen.path(
    (c) => {
      c.moveTo(-44, -48);
      c.quadraticCurveTo(-42, -60, -30, -60);
      c.lineTo(30, -60);
      c.quadraticCurveTo(42, -60, 44, -48);
    },
    'bone',
    { stroke: 0.6, width: 1 },
  );
  pen.panel(-80, -48, 160, 96, 'bone', 0.62, 0, 5, 0.8);
  for (const x of [-60, 60]) pen.rect(x - 8, 48, 16, 5, 'bone', 0.5);

  pen.panel(-72, -40, 100, 80, 'jade', 0.9, 0.08, 9, 0.8);
  for (let i = 1; i < 8; i++) {
    const x = -72 + i * 12.5;
    pen.line(
      [
        [x, -38],
        [x, 38],
      ],
      'jade',
      i === 4 ? 0.42 : 0.2,
      0.3,
    );
  }
  for (let i = 1; i < 6; i++) {
    const y = -40 + i * 13.33;
    pen.line(
      [
        [-70, y],
        [26, y],
      ],
      'jade',
      i === 3 ? 0.42 : 0.2,
      0.3,
    );
  }

  const orbit = ramp(u, 0.52, 0.72);
  const square = ramp(u, 0.3, 0.48) * (1 - orbit);
  const curve: Point[] = [];
  for (let i = 0; i <= 140; i++) {
    const k = i / 140;
    const sine = Math.sin(k * TAU * 2.5 + t * 2.6);
    const sharp = clamp(sine * 6, -1, 1);
    const wave: Point = [-69 + k * 94, lerp(sine, sharp, square) * 24];
    const figure: Point = [
      -22 + Math.sin(k * TAU * 3 + t * 0.9) * 40,
      Math.sin(k * TAU * 2) * 30,
    ];
    curve.push([
      lerp(wave[0], figure[0], orbit),
      lerp(wave[1], figure[1], orbit),
    ]);
  }
  pen.line(curve, 'green', 1, 0.9);

  knob(pen, 42, -26, 8.5, wobble(t, 1) * 0.4 + u * 0.6, 'green');
  knob(pen, 65, -26, 8.5, wobble(t, 2), 'amber');
  for (let i = 0; i < 3; i++) {
    knob(pen, 38 + i * 15, 1, 5, wobble(t, i + 3), 'bone');
    const lit = Math.sin(t * 2 + i * 2 + u * 9) > 0;
    pen.rect(34.5 + i * 15, 13, 7, 5, i ? 'amber' : 'green', lit ? 1 : 0.3);
    pen.arc(38 + i * 15, 31, 4, 4, 'bone', 0.75, 0.5);
    pen.disc(38 + i * 15, 31, 1.4, 'bone', 0.9);
  }
};

const PATCHES: [number, number, number, number, Hue][] = [
  [-66, -20, -20, 14, 'amber'],
  [-50, 38, 4, -20, 'plum'],
  [-34, -20, 34, 38, 'green'],
  [-4, 38, 66, -20, 'vermilion'],
  [20, -20, 50, 14, 'amber'],
  [-66, 14, 20, 38, 'plum'],
  [34, -20, 66, 38, 'green'],
];

/** Modular synthesizer: two rows of modules under a tangle of patch cables. */
const modular: Instrument = (pen, t, u) => {
  pen.panel(-80, -54, 160, 108, 'amber', 0.75, 0, 2, 1);
  for (let row = 0; row < 2; row++) {
    const y = -50 + row * 51;
    for (let col = 0; col < 5; col++) {
      const x = -76 + col * 30.6;
      pen.panel(x, y, 29.6, 49, 'bone', 0.5, 0.07, 0, 0.4);
      const seed = row * 5 + col;
      if (seed % 3 === 0) {
        knob(pen, x + 15, y + 13, 8.5, wobble(t + u * 7, seed), 'amber');
      } else {
        knob(pen, x + 8, y + 9, 4.6, wobble(t + u * 7, seed), 'bone');
        knob(pen, x + 21.5, y + 9, 4.6, wobble(t + u * 7, seed + 1), 'plum');
        const lit = Math.sin(t * 5 + seed * 1.7 + u * 20) > 0.2;
        pen.disc(x + 15, y + 19.5, 2, 'vermilion', lit ? 1 : 0.3);
      }
      for (const [jx, jy] of [
        [8, 30],
        [21.5, 30],
        [8, 42],
        [21.5, 42],
      ] as const) {
        pen.arc(x + jx, y + jy, 2.7, 2.7, 'bone', 0.6, 0.4);
      }
    }
  }
  PATCHES.forEach(([x0, y0, x1, y1, hue], i) => {
    // Cables plug in one by one as the scroll advances.
    const plugged = ramp(u, 0.12 + i * 0.045, 0.24 + i * 0.045);
    if (plugged <= 0) return;
    const ex = lerp(x0, x1, plugged);
    const ey = lerp(Math.min(y0 + 30, 44), y1, plugged);
    // Never lower than the case, plugged or not.
    const slack = Math.min(26, 54 - Math.max(y0, ey));
    const sag = slack + Math.sin(t * 0.9 + i) * 2;
    pen.path(
      (c) => {
        c.moveTo(x0, y0);
        c.bezierCurveTo(
          x0 + (ex - x0) * 0.2,
          y0 + sag,
          x0 + (ex - x0) * 0.8,
          ey + sag,
          ex,
          ey,
        );
      },
      hue,
      { stroke: 0.95, width: 1 },
    );
    pen.disc(x0, y0, 2.8, hue, 1);
    pen.disc(ex, ey, 2.8, hue, 1);
  });
};

const KICK = 0b0001000100010001;
const PATTERNS = [
  0b1001000100101001, 0b0001000000010000, 0b1010101010101010,
  0b0100100001001000,
];

/** Drum machine: sixteen pads, a step sequencer and its running light. */
const drums: Instrument = (pen, t, u) => {
  pen.panel(-80, -54, 160, 108, 'bone', 0.62, 0, 4, 0.8);
  const step = Math.floor(t * 3 + u * 16) % 16;

  pen.panel(-73, -47, 60, 20, 'amber', 0.85, 0.1, 0, 0.6);
  for (let i = 0; i < 14; i++) {
    const beat = Math.abs(Math.sin(i * 1.7 + step * 0.9));
    const h = 2 + 13 * beat;
    pen.rect(-70 + i * 4, -30 - h, 2.4, h, 'amber', 0.95);
  }
  for (let i = 0; i < 4; i++) {
    knob(pen, -66 + i * 15.4, -14, 5.6, wobble(t * 0.5, i * 1.3), 'vermilion');
  }
  for (let i = 0; i < 4; i++) {
    const x = -66 + i * 15.4;
    pen.line(
      [
        [x, 0],
        [x, 24],
      ],
      'bone',
      0.4,
      0.4,
    );
    pen.rect(
      x - 4,
      18 - 15 * wobble(t * 0.4 + u * 2.5, i),
      8,
      4.6,
      'bone',
      0.95,
    );
  }

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const hit = (PATTERNS[row] >> ((step + col * 5) % 16)) & 1;
      const hue: Hue = row % 2 ? 'plum' : 'vermilion';
      const x = -6 + col * 20.4;
      const y = -47 + row * 18.6;
      pen.panel(x, y, 18, 16, hit ? hue : 'bone', 0.85, hit ? 0.85 : 0.16, 1.5);
    }
  }

  for (let i = 0; i < 16; i++) {
    const on = (KICK >> i) & 1 || (PATTERNS[0] >> i) & 1;
    const now = i === step;
    pen.rect(
      -73 + i * 9.2,
      34,
      7,
      12,
      now ? 'green' : on ? 'amber' : 'bone',
      now ? 1 : on ? 0.75 : 0.26,
    );
  }
};

/** Vocoder: a voice goes into the microphone and comes out as bands. */
const vocoder: Instrument = (pen, t, u) => {
  // A small synthesizer whose filter bank shows the voice, over its keys.
  pen.panel(-24, -40, 104, 88, 'bone', 0.7, 0, 3, 0.7);
  pen.panel(-18, -34, 92, 38, 'plum', 0.7, 0.05, 0, 0.5);
  const bands = 13;
  for (let i = 0; i < bands; i++) {
    const formant =
      Math.exp(-(((i - 3 - 2 * Math.sin(t * 1.3 + u * 6)) / 2) ** 2)) +
      0.8 * Math.exp(-(((i - 9 - 2 * Math.cos(t * 0.9)) / 1.7) ** 2));
    const h = 3 + 30 * clamp(formant * (0.7 + 0.3 * Math.sin(t * 9 + i)));
    pen.rect(-15 + i * 6.8, 2 - h, 4.7, h, h > 21 ? 'amber' : 'plum', 0.95);
  }
  for (let i = 0; i < 6; i++) {
    knob(pen, -11 + i * 15.6, 11, 4, wobble(t + u * 5, i), 'green');
  }
  const keys = 11;
  const pressed = Math.floor(t * 2.4 + u * 14) % keys;
  for (let i = 0; i < keys; i++) {
    const x = -20 + i * 8.8;
    const down = i === pressed || i === (pressed + 4) % keys;
    pen.rect(x, 20, 7.8, 24, down ? 'amber' : 'bone', down ? 1 : 0.7);
    if (i && ![3, 7, 10].includes(i)) pen.rect(x - 3, 20, 5.4, 13, 'bone', 0);
  }

  // Sound rings travelling from the capsule to the unit.
  for (let i = 0; i < 3; i++) {
    const k = (t * 0.7 + i / 3) % 1;
    const r = 22 + k * 24;
    pen.arc(-54, -28, r, r, 'plum', 0.9 * (1 - k), 0.6, -0.75, 0.6);
  }

  // Microphone on a gooseneck.
  pen.path(
    (c) => {
      c.moveTo(-54, -8);
      c.bezierCurveTo(-54, 14, -70, 16, -62, 34);
      c.lineTo(-62, 42);
    },
    'bone',
    { stroke: 0.8, width: 1.1 },
  );
  pen.fill(
    [
      [-78, 42],
      [-46, 42],
      [-42, 50],
      [-82, 50],
    ],
    'bone',
    0.7,
  );
  pen.fill(
    [
      [-64, -16],
      [-44, -16],
      [-48, -2],
      [-60, -2],
    ],
    'bone',
    0.55,
  );
  const capsule = (c: OffscreenCanvasRenderingContext2D) =>
    c.ellipse(-54, -34, 17, 20, 0, 0, TAU);
  pen.path(capsule, 'bone', { fill: 0.24 });
  for (let i = -2; i <= 2; i++) {
    const w = Math.sqrt(1 - (i / 3.1) ** 2);
    pen.line(
      [
        [-54 - 17 * w, -34 + i * 6.4],
        [-54 + 17 * w, -34 + i * 6.4],
      ],
      'bone',
      0.62,
      0.4,
    );
    pen.line(
      [
        [-54 + i * 5.6, -34 - 20 * w],
        [-54 + i * 5.6, -34 + 20 * w],
      ],
      'bone',
      0.5,
      0.4,
    );
  }
  pen.path(capsule, 'bone', { stroke: 1, width: 1 });
  pen.line(
    [
      [-71, -34],
      [-37, -34],
    ],
    'vermilion',
    1,
    1,
  );
  // The lead from the microphone into the rack.
  pen.path(
    (c) => {
      c.moveTo(-46, 46);
      c.bezierCurveTo(-34, 58, -36, 40, -24, 40);
    },
    'green',
    { stroke: 0.8, width: 0.7 },
  );
};

function reel(pen: Pen, x: number, y: number, tape: number, angle: number) {
  const r = 31;
  pen.disc(x, y, r, 'bone', 0);
  pen.disc(x, y, tape, 'amber', 0.4);
  pen.arc(x, y, r, r, 'bone', 1, 0.9);
  pen.arc(x, y, tape, tape, 'amber', 0.8, 0.5);
  for (let i = 0; i < 3; i++) {
    const a = angle + (i * TAU) / 3;
    // Three windows cut out of the flange.
    pen.path(
      (c) => {
        c.arc(x, y, r * 0.82, a - 0.36, a + 0.36);
        c.arc(x, y, r * 0.36, a + 0.3, a - 0.3, true);
        c.closePath();
      },
      'bone',
      { fill: 0, stroke: 0.85, width: 0.5 },
    );
  }
  pen.disc(x, y, 7, 'bone', 0.95);
  pen.disc(x, y, 2.6, 'bone', 0);
}

/** Reel-to-reel tape recorder: where everything played ends up. */
const recorder: Instrument = (pen, t, u) => {
  pen.panel(-80, -56, 160, 112, 'bone', 0.62, 0, 4, 0.8);
  const angle = t * 1.1 + u * 9;
  const wound = clamp(0.25 + u * 0.5);
  const left = lerp(27, 14, wound);
  const right = lerp(14, 27, wound);

  pen.line(
    [
      [-39 - left, -20],
      [-52, 19],
      [-16, 21],
      [16, 21],
      [52, 19],
      [39 + right, -20],
    ],
    'amber',
    0.9,
    0.6,
  );
  reel(pen, -39, -20, left, angle);
  reel(pen, 39, -20, right, angle * 1.15);

  pen.panel(-19, 14, 38, 12, 'bone', 0.9, 0.3, 1, 0.6);
  for (let i = 0; i < 3; i++) pen.rect(-14 + i * 11, 17, 6, 6, 'green', 0.95);

  for (const side of [-1, 1]) {
    const x = side * 51;
    pen.panel(x - 23, 29, 46, 20, 'amber', 0.85, 0.14, 1, 0.5);
    const swing = Math.sin(t * 3.1 + side + u * 12) * 0.5 + side * 0.1;
    pen.line(
      [
        [x, 47],
        [x + Math.sin(swing) * 17, 47 - Math.cos(swing) * 15],
      ],
      'vermilion',
      1,
      0.8,
    );
  }
  for (let i = 0; i < 4; i++) {
    const on = i === 2;
    pen.rect(-21 + i * 11, 34, 9, 11, on ? 'vermilion' : 'bone', on ? 1 : 0.5);
  }
};

/** One per role, in the order of the page. */
export const INSTRUMENTS: Instrument[] = [
  synth,
  oscilloscope,
  modular,
  drums,
  vocoder,
  recorder,
];
