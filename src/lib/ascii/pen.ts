import { TAU } from '@/lib/math';
import { ink, type Hue } from './ink';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type Point = [number, number];

/**
 * Vector drawing in page pixels. Stroke widths are given in character cells,
 * so a line of width 1 stays legible as characters at any scale.
 */
export class Pen {
  private scale = 1;

  constructor(
    readonly ctx: OffscreenCanvasRenderingContext2D,
    readonly cell: number,
  ) {}

  /**
   * Draws in a local space of w × h, centred on 0,0 and fitted inside `box`.
   */
  fit(box: Box, w: number, h: number, draw: () => void, zoom = 1) {
    const scale = Math.min(box.w / w, box.h / h) * zoom;
    this.at(box.x + box.w / 2, box.y + box.h / 2, scale, draw);
  }

  at(x: number, y: number, scale: number, draw: () => void) {
    if (scale <= 0) return;
    const outer = this.scale;
    this.ctx.save();
    this.ctx.translate(x, y);
    this.ctx.scale(scale, scale);
    this.scale = outer * scale;
    draw();
    this.scale = outer;
    this.ctx.restore();
  }

  private stroke(hue: Hue, value: number, width: number) {
    this.ctx.strokeStyle = ink(hue, value);
    this.ctx.lineWidth = (width * this.cell) / this.scale;
    this.ctx.stroke();
  }

  private trace(points: Point[], close = false) {
    this.ctx.beginPath();
    for (const [x, y] of points) this.ctx.lineTo(x, y);
    if (close) this.ctx.closePath();
  }

  line(points: Point[], hue: Hue, value = 1, width = 0.6) {
    this.trace(points);
    this.stroke(hue, value, width);
  }

  /** Filled shape. A value of 0 paints black, which hides what is behind. */
  fill(points: Point[], hue: Hue, value = 1) {
    this.trace(points, true);
    this.ctx.fillStyle = ink(hue, value);
    this.ctx.fill();
  }

  rect(x: number, y: number, w: number, h: number, hue: Hue, value = 1) {
    this.ctx.fillStyle = ink(hue, value);
    this.ctx.fillRect(x, y, w, h);
  }

  /** Outlined box with an opaque, dim interior. */
  panel(
    x: number,
    y: number,
    w: number,
    h: number,
    hue: Hue,
    value = 1,
    inside = 0,
    radius = 0,
    width = 0.6,
  ) {
    this.ctx.beginPath();
    this.ctx.roundRect(x, y, w, h, radius);
    this.ctx.fillStyle = ink(hue, inside);
    this.ctx.fill();
    this.stroke(hue, value, width);
  }

  disc(x: number, y: number, r: number, hue: Hue, value = 1) {
    this.ctx.beginPath();
    this.ctx.arc(x, y, Math.max(0, r), 0, TAU);
    this.ctx.fillStyle = ink(hue, value);
    this.ctx.fill();
  }

  arc(
    x: number,
    y: number,
    rx: number,
    ry: number,
    hue: Hue,
    value = 1,
    width = 0.6,
    from = 0,
    to = TAU,
    tilt = 0,
  ) {
    this.ctx.beginPath();
    this.ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), tilt, from, to);
    this.stroke(hue, value, width);
  }

  /** Canvas path commands, for curves. */
  path(
    build: (ctx: OffscreenCanvasRenderingContext2D) => void,
    hue: Hue,
    paint: { fill?: number; stroke?: number; width?: number },
  ) {
    this.ctx.beginPath();
    build(this.ctx);
    if (paint.fill !== undefined) {
      this.ctx.fillStyle = ink(hue, paint.fill);
      this.ctx.fill();
    }
    if (paint.stroke !== undefined) {
      this.stroke(hue, paint.stroke, paint.width ?? 0.6);
    }
  }
}
