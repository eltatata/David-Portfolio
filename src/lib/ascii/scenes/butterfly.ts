import type { Engine } from '../engine';
import type { Pen } from '../pen';
import { clamp, lerp, ramp } from '../score';

/** One right-hand pair of wings, in a box of roughly 100 × 110. */
function foreWing(c: OffscreenCanvasRenderingContext2D) {
  c.moveTo(1, -8);
  c.bezierCurveTo(12, -40, 40, -62, 66, -56);
  c.bezierCurveTo(74, -53, 70, -38, 62, -24);
  c.bezierCurveTo(56, -10, 42, 0, 22, 4);
  c.bezierCurveTo(12, 6, 4, 2, 1, -8);
}

function hindWing(c: OffscreenCanvasRenderingContext2D) {
  c.moveTo(1, -4);
  c.bezierCurveTo(16, 0, 42, 0, 50, 14);
  c.bezierCurveTo(55, 28, 42, 40, 32, 42);
  c.bezierCurveTo(30, 50, 26, 60, 21, 58);
  c.bezierCurveTo(18, 48, 6, 30, 1, 8);
}

function wing(pen: Pen) {
  pen.path(hindWing, 'jade', { fill: 0.34, stroke: 0.9, width: 1 });
  pen.path(foreWing, 'green', { fill: 0.42, stroke: 1, width: 1.2 });
  for (const [x, y] of [
    [58, -50],
    [65, -40],
    [58, -24],
    [46, -9],
  ] as const) {
    pen.line(
      [
        [3, -8],
        [x * 0.5, y * 0.62],
        [x, y],
      ],
      'bone',
      0.75,
      0.5,
    );
  }
  for (const [x, y] of [
    [46, 14],
    [40, 34],
    [24, 46],
  ] as const) {
    pen.line(
      [
        [3, 2],
        [x, y],
      ],
      'bone',
      0.55,
      0.45,
    );
  }
  pen.disc(48, -40, 6, 'vermilion', 1);
  pen.disc(48, -40, 2.6, 'bone', 1);
  pen.disc(36, 24, 5, 'amber', 0.95);
}

function wings(pen: Pen, open: number, draw: (pen: Pen) => void) {
  for (const side of [-1, 1]) {
    pen.ctx.save();
    pen.ctx.scale(side * open, 1);
    draw(pen);
    pen.ctx.restore();
  }
}

/**
 * The curtain: closed wings that open and grow past the screen. Whatever they
 * sweep over is cut out of the canvas, and the page is underneath.
 */
export function butterfly(engine: Engine, t: number) {
  const { width, height } = engine;
  const { compact } = engine;
  const size = Math.min(height / (compact ? 130 : 155), width / 150);
  const spread = ramp(t, 0.12, 0.52);
  const open = lerp(0.07, 1, spread) * (1 - 0.12 * Math.sin(t * 21) * (1 - t));
  const grow = (at: number) => 1 + 11 * clamp((at - 0.46) / 0.54) ** 2.2;
  const cx = width * 0.5;
  const cy = height * 0.52;

  const picture = engine.paint('wing', (pen) => {
    pen.at(cx, cy, size * grow(t), () => {
      wings(pen, open, wing);
      if (t < 0.7) {
        pen.path((c) => c.ellipse(0, 0, 2.2, 17, 0, 0, 7), 'bone', {
          fill: 0.9,
        });
        for (const side of [-1, 1]) {
          pen.path(
            (c) => {
              c.moveTo(side, -16);
              c.quadraticCurveTo(side * 5, -34, side * 15, -40);
            },
            'bone',
            { stroke: 0.9, width: 0.5 },
          );
        }
      }
    });
    const hole = grow(t - 0.1) - 1;
    pen.at(cx, cy, size * hole, () =>
      wings(pen, open, () => {
        pen.path(hindWing, 'ion', { fill: 1 });
        pen.path(foreWing, 'ion', { fill: 1 });
      }),
    );
  });

  const forming = 0.75 * (1 - ramp(t, 0, 0.13));
  if (forming > 0) {
    engine.scatter(
      picture,
      () => forming,
      () => [0, -height * 0.2],
    );
  } else {
    engine.show(picture);
  }
  engine.cut(picture);
}
