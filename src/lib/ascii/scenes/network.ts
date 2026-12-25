import { clamp, lerp, ramp } from '@/lib/math';
import type { Engine } from '../engine';
import type { Hue } from '../ink';
import type { Box, Pen, Point } from '../pen';

const LAYERS = [3, 5, 4, 2];
const NODES = LAYERS.flatMap((count, layer) =>
  Array.from({ length: count }, (_, i) => ({
    layer,
    // -1 to 1 on both axes.
    x: (layer / (LAYERS.length - 1)) * 2 - 1,
    y: ((i + 0.5) / count) * 2 - 1,
    seed: layer * 7.3 + i * 2.9,
  })),
);
/** Each node only talks to those at about its height: a web, not a tangle. */
const EDGES = NODES.flatMap((a, i) =>
  NODES.flatMap((b, j) =>
    b.layer === a.layer + 1 && Math.abs(a.y - b.y) < 0.72
      ? [[i, j] as const]
      : [],
  ),
);

/** Lines of a program, as indent and length of each token. */
const PROGRAM: [number, number[]][] = [
  [0, [6, 9, 3]],
  [1, [5, 12]],
  [1, [8, 4, 7]],
  [2, [10, 5]],
  [2, [4, 6, 9]],
  [1, [3]],
  [1, [7, 11]],
  [0, [2]],
];
const TOKEN_HUES: Hue[] = ['green', 'bone', 'amber', 'ion'];

/**
 * Writes the program as things settle, one line per row. Returns where each
 * line ends, for it to feed the network.
 */
function program(pen: Pen, area: Box, gather: number) {
  const lineH = (area.h * 0.86) / PROGRAM.length;
  const unit = area.w / 24;
  return PROGRAM.map(([indent, tokens], row): Point => {
    const y = area.y + area.h * 0.07 + lineH * (row + 0.5);
    const written = ramp(gather, row * 0.05, 0.4 + row * 0.05);
    const total = tokens.reduce((sum, n) => sum + n + 1, 0);
    let x = area.x + indent * unit * 2.2;
    let left = total * written;
    tokens.forEach((n, k) => {
      const w = Math.min(n, left) * unit;
      if (w > 0) {
        const hue = TOKEN_HUES[(k + row) % TOKEN_HUES.length];
        pen.rect(x, y - lineH * 0.17, w, lineH * 0.34, hue, 0.62);
      }
      left = Math.max(0, left - n - 1);
      x += (n + 1) * unit;
    });
    return [area.x + area.w, y];
  });
}

/**
 * The end of the trip: code on one side composes itself, becomes data, goes
 * through a neural network and comes out as two calm signals, one per link.
 * `gather` goes from 0 (everything still moving) to 1 (at rest).
 */
export function network(pen: Pen, engine: Engine, gather: number) {
  const { time, compact } = engine;
  const box = engine.roomIn(engine.boxes.contact);
  const speed = lerp(1, 0.32, gather);
  const flow = time * 0.5 * speed;

  const area = compact
    ? {
        x: box.x + box.w * 0.3,
        y: box.y + box.h * 0.06,
        w: box.w * 0.62,
        h: box.h * 0.9,
      }
    : {
        x: box.x + box.w * 0.34,
        y: box.y + box.h * 0.1,
        w: box.w * 0.6,
        h: box.h * 0.8,
      };
  const unrest = 1 - ramp(gather, 0, 0.8);
  const place = NODES.map((node): Point => {
    const sway = (0.01 + unrest * 0.09) * area.h;
    return [
      area.x +
        ((node.x + 1) / 2) * area.w +
        Math.cos(node.seed * 3 + time * 0.5) * sway * 0.6,
      area.y +
        ((node.y + 1) / 2) * area.h +
        Math.sin(node.seed * 5 + time * 0.6) * sway,
    ];
  });

  const width = area.x - box.x - box.w * 0.05;
  const heads = program(pen, { ...area, x: box.x, w: width }, gather);
  heads.forEach(([x, y], i) => {
    const target = place[i % LAYERS[0]];
    const middle = (x + target[0]) / 2;
    pen.path(
      (c) => {
        c.moveTo(x, y);
        c.bezierCurveTo(middle, y, middle, target[1], target[0], target[1]);
      },
      'jade',
      { stroke: 0.5, width: 0.45 },
    );
  });

  EDGES.forEach(([i, j], n) => {
    const a = place[i];
    const b = place[j];
    const weight = 0.5 + 0.5 * Math.sin(n * 2.4 + flow * 0.9);
    pen.line([a, b], 'jade', 0.42 + weight * 0.4, 0.5);
    if (n % 3) return;
    const k = (flow * 0.55 + n * 0.137) % 1;
    const at: Point = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
    const tail: Point = [
      lerp(a[0], b[0], Math.max(0, k - 0.16)),
      lerp(a[1], b[1], Math.max(0, k - 0.16)),
    ];
    pen.line([tail, at], 'green', 0.95, 0.9);
  });

  const size =
    Math.min(area.w, area.h) * 0.022 + pen.cell * (compact ? 0.3 : 0.55);
  NODES.forEach((node, i) => {
    const [x, y] = place[i];
    const firing = clamp(
      0.5 + 0.5 * Math.sin(flow * 3.4 - node.layer * 1.3 + node.seed),
    );
    const output = node.layer === LAYERS.length - 1;
    pen.disc(x, y, size * 1.5, 'bone', 0);
    pen.disc(
      x,
      y,
      size * (output ? 1.25 : 0.95),
      output || firing > 0.7 ? 'green' : 'bone',
      output ? 1 : 0.45 + firing * 0.5,
    );
    pen.arc(x, y, size * 1.5, size * 1.5, 'bone', 0.8, 0.5);
    if (output) {
      const ring = (flow * 0.6 + i * 0.5) % 1;
      const r = size * (1.6 + ring * 2.4);
      pen.arc(x, y, r, r, 'green', 0.8 * (1 - ring), 0.5);
    }
  });
}
