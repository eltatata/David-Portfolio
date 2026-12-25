import type { Engine } from '../engine';
import {
  cameraAt,
  clamp,
  PROJECTS,
  ramp,
  stopProgress,
  window4,
} from '../score';
import { dust } from './dust';
import { network } from './network';
import { PHENOMENA } from './phenomena';

const BOX_W = 164;
const BOX_H = 156;
const JOURNEY = { ...PROJECTS, count: PROJECTS.count + 1 };
const END = PROJECTS.intro + PROJECTS.step * PROJECTS.count + PROJECTS.finale;

/** Size of something at a distance in stops: far is small, past is huge. */
const zoomAt = (distance: number) => Math.exp(-distance * 2.1);

/** The first one is there from the start, as loose particles all around. */
const openingZoom = (distance: number) => 1 + distance * 1.5;

/**
 * Space: a dive forwards. Each phenomenon grows out of a point ahead, holds
 * while its project is read and then goes past the camera in pieces.
 */
export function projects(engine: Engine, x: number) {
  const { time, width, height } = engine;
  const box = engine.roomIn(engine.boxes.projects);
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const camera = cameraAt(x, JOURNEY);
  const moving = Math.abs(cameraAt(x + 0.03, JOURNEY) - camera) * 9;
  const last = PHENOMENA.length - 1;
  const out = clamp((x - END + 0.35) / (PROJECTS.out + 0.35));

  const phenomenon = (i: number, zoom: number) =>
    engine.paint('dust', (pen) =>
      pen.fit(
        box,
        BOX_W,
        BOX_H,
        () => PHENOMENA[i](pen, time, stopProgress(x, i, JOURNEY)),
        zoom,
      ),
    );

  if (out > 0) {
    // The planets keep the last word: they become the nodes of a network.
    const system = phenomenon(last, 1);
    const web = engine.paint('code', (pen) => network(pen, engine, 0));
    engine.morph(system, web, out, 0.1);
    return;
  }

  engine.show(
    engine.paint('dust', (pen) => {
      const quiet = 1 - 0.55 * window4(x, 0.5, 1, END - 1, END - 0.6);
      pen.ctx.globalAlpha = quiet;
      dust(pen, engine, Math.max(0, camera + 1), clamp(moving));
      pen.ctx.globalAlpha = 1;
    }),
  );

  PHENOMENA.forEach((_, i) => {
    // The last system stays while the invitation to see more is read.
    const distance = i === last ? Math.max(0, i - camera) : i - camera;
    const opening = i === 0 && distance > 0;
    if ((distance > 0.95 && !opening) || distance < -0.62) return;
    const zoom = opening ? openingZoom(distance) : zoomAt(distance);
    const grid = phenomenon(i, zoom);
    if (opening) {
      engine.show(grid);
      return;
    }
    const loose =
      distance > 0
        ? ramp(distance, 0.35, 0.95) * 0.7
        : ramp(-distance, 0.06, 0.6);
    if (loose <= 0) {
      engine.show(grid);
      return;
    }
    engine.scatter(
      grid,
      () => loose,
      (px, py) => {
        const force = distance > 0 ? -0.2 : 0.9;
        return [
          clamp((px - cx) * force, -width, width),
          clamp((py - cy) * force, -height, height),
        ];
      },
    );
  });
}
