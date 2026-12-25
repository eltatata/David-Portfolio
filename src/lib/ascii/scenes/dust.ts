import type { Engine } from '../engine';
import type { Pen } from '../pen';

const COUNT = 420;
const seeds = Array.from({ length: COUNT }, (_, i) => {
  const n = (k: number) => {
    const v = Math.sin((i + 1) * k) * 43758.5453;
    return v - Math.floor(v);
  };
  return { angle: n(12.98) * Math.PI * 2, far: n(78.23), z: n(37.71) };
});

/**
 * Loose particles seen from inside, flying past as the camera goes deeper.
 * It is the void the physics happens in, and what the last tape turns into.
 */
export function dust(pen: Pen, engine: Engine, depth: number, rush = 0) {
  const { width, height, time, cell } = engine;
  const box = engine.boxes.projects;
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const reach = Math.max(width, height) * 0.16;

  seeds.forEach(({ angle, far, z }, i) => {
    const at = (((z - depth * 0.42 - time * 0.012) % 1) + 1) % 1;
    const near = 1 - at;
    const r = (reach * (0.35 + far * 1.6)) / (at * 1.7 + 0.12);
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r * 0.8;
    const hue = i % 9 === 0 ? 'amber' : i % 4 === 0 ? 'ion' : 'bone';
    const glow = Math.min(1, near * 0.9 + 0.12) * Math.min(1, at * 8);
    if (rush > 0.04) {
      const tail = 1 - rush * 0.16 * near;
      pen.line(
        [
          [x, y],
          [cx + (x - cx) * tail, cy + (y - cy) * tail],
        ],
        hue,
        glow * 0.8,
        0.5,
      );
    }
    pen.disc(x, y, cell * (0.28 + near * 0.35), hue, glow);
  });
}
