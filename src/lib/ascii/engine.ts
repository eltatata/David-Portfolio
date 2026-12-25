import { clamp, lerp, ramp, TAU } from '@/lib/math';
import {
  buildAtlas,
  buildMatcher,
  EMPTY,
  GLYPHS,
  OPEN,
  SUB_X,
  SUB_Y,
  TEXTURES,
  type Texture,
} from './glyphs';
import { Grid } from './grid';
import { HUES, HUE_OF_BITS, LEVELS } from './ink';
import { Pen, type Box } from './pen';
import type { SectionKey } from './score';

export interface Theme {
  family: string;
  background: string;
  tones: string[];
}

export interface Layout {
  width: number;
  height: number;
  dpr: number;
  /** Where each section wants its figure, in page pixels. */
  boxes: Record<SectionKey, Box>;
}

/** x, y, w, h and strength of an area where text needs calm. */
export type QuietArea = [number, number, number, number, number];

export interface Frame {
  time: number;
  section: SectionKey;
  x: number;
  pointer: [x: number, y: number, energy: number];
  quiet: QuietArea[];
  /** Progress of the opening butterfly, or null once it is over. */
  curtain: number | null;
}

const MAX_DPR = 2;
const LENS = 7;

/** Brightness (0-255) to the two bits the shape matcher understands. */
const QUANTISED = Uint8Array.from({ length: 256 }, (_, v) =>
  v < 22 ? 0 : v < 92 ? 1 : v < 172 ? 2 : 3,
);

function cellFor(width: number) {
  if (width < 640) return { w: 5, h: 9 };
  if (width < 1700) return { w: 7, h: 13 };
  return { w: 8, h: 15 };
}

/**
 * Turns vector drawings into characters. Scenes paint on a tiny raster (2 × 4
 * samples per character); every cell then takes the glyph whose shape is
 * closest to its samples. Only the cells that changed reach the canvas.
 */
export class Engine {
  width = 0;
  height = 0;
  /** Character width in page pixels: the natural stroke width. */
  cell = 7;
  boxes!: Layout['boxes'];
  time = 0;
  /** One random number from 0 to 1 per cell, stable between frames. */
  noise = new Float32Array(0);

  private quiet: QuietArea[] = [];
  private cellH = 13;
  private tileW = 7;
  private tileH = 13;
  private cols = 0;
  private rows = 0;
  private atlas!: OffscreenCanvas;
  private raster = new OffscreenCanvas(1, 1);
  private pen!: Pen;
  private pool: Grid[] = [];
  private used = 0;
  private final!: Grid;
  private shown!: Grid;
  private readonly match: (key: number) => number;
  private readonly screen: OffscreenCanvasRenderingContext2D;

  constructor(
    private readonly canvas: OffscreenCanvas,
    private readonly theme: Theme,
  ) {
    this.screen = canvas.getContext('2d')!;
    this.match = buildMatcher(theme.family);
  }

  get compact() {
    return this.width < 1024;
  }

  resize({ width, height, dpr, boxes }: Layout) {
    this.boxes = boxes;
    const ratio = Math.min(dpr, MAX_DPR);
    const size = cellFor(width);
    const tileW = Math.round(size.w * ratio);
    const tileH = Math.round(size.h * ratio);
    if (width === this.width && height === this.height && tileW === this.tileW)
      return;

    this.width = width;
    this.height = height;
    this.tileW = tileW;
    this.tileH = tileH;
    this.cell = tileW / ratio;
    this.cellH = tileH / ratio;
    this.cols = Math.ceil(width / this.cell);
    this.rows = Math.ceil(height / this.cellH);

    this.canvas.width = Math.round(width * ratio);
    this.canvas.height = Math.round(height * ratio);
    this.atlas = buildAtlas(
      tileW,
      tileH,
      this.theme.family,
      this.theme.background,
      this.theme.tones,
    );

    this.raster = new OffscreenCanvas(this.cols * SUB_X, this.rows * SUB_Y);
    const ctx = this.raster.getContext('2d', {
      willReadFrequently: true,
      alpha: false,
    })!;
    this.pen = new Pen(ctx, this.cell);
    this.pool = [];
    this.final = new Grid(this.cols, this.rows);
    this.shown = new Grid(this.cols, this.rows);
    // Matches no glyph, so the first frame draws every cell.
    this.shown.glyph.fill(OPEN - 1);

    let seed = 7;
    this.noise = Float32Array.from({ length: this.cols * this.rows }, () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    });
  }

  begin(time: number, quiet: QuietArea[] = []) {
    this.time = time;
    this.quiet = quiet;
    this.used = 0;
    this.final.clear();
  }

  /**
   * On small screens text and figure share the stage. On its own, the figure
   * sits lower, in the middle of the screen; as the text arrives, it moves
   * into whatever room is left between heading and details.
   */
  roomIn(box: Box): Box {
    if (!this.compact) return box;
    const strongest = (test: (area: QuietArea) => boolean) =>
      this.quiet.filter(test).sort((a, b) => b[4] - a[4])[0];
    const above = strongest(([, y]) => y <= box.y);
    const end = box.y + box.h;
    const drop = (this.height - end) * 0.35;
    const below = strongest(([, y]) => y > box.y && y < end + drop);
    const pushed = below ? clamp(below[4] * 1.06) : 0;

    let top = box.y + drop * (1 - pushed);
    if (above) {
      const free = above[1] + above[3] + this.cellH;
      top = lerp(top, free, above[4]);
    }
    let bottom = end + drop;
    if (below) {
      const free = Math.min(end, below[1] - this.cellH);
      bottom = lerp(bottom, free, pushed);
    }
    return { ...box, y: top, h: Math.max(84, bottom - top) };
  }

  /** Paints a drawing and returns it as characters. */
  paint(texture: Texture, draw: (pen: Pen) => void): Grid {
    const { ctx } = this.pen;
    const { width, height } = this.raster;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, width, height);
    ctx.setTransform(SUB_X / this.cell, 0, 0, SUB_Y / this.cellH, 0, 0);
    ctx.lineJoin = 'round';
    draw(this.pen);

    const grid = this.grid();
    this.convert(ctx.getImageData(0, 0, width, height).data, grid, texture);
    return grid;
  }

  private grid() {
    const grid = (this.pool[this.used] ??= new Grid(this.cols, this.rows));
    this.used++;
    grid.clear();
    return grid;
  }

  private convert(data: Uint8ClampedArray, grid: Grid, texture: Texture) {
    const { cols, rows, noise } = this;
    const tiers = TEXTURES[texture];
    const stride = cols * SUB_X * 4;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        let peak = 0;
        let low = 255;
        let sum = 0;
        let key = 0;
        let bits = 0;
        const base = y * SUB_Y * stride + x * SUB_X * 4;
        for (let s = 0; s < SUB_X * SUB_Y; s++) {
          const p = base + (s >> 1) * stride + (s & 1) * 4;
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];
          const v = r > g ? (r > b ? r : b) : g > b ? g : b;
          key |= QUANTISED[v] << (s * 2);
          sum += v;
          if (v < low) low = v;
          if (v > peak) {
            peak = v;
            const half = v >> 1;
            bits = (r > half ? 4 : 0) | (g > half ? 2 : 0) | (b > half ? 1 : 0);
          }
        }
        if (peak < 14) continue;

        const i = y * cols + x;
        let glyph: number;
        if (peak - low < 46 || key === 0) {
          const density = sum / (8 * 255) + (noise[i] - 0.5) * 0.14;
          const tier =
            tiers[Math.floor(clamp(density, 0, 0.999) * tiers.length)];
          glyph = tier[Math.floor(noise[i] * 997) % tier.length];
        } else {
          glyph = this.match(key);
        }
        const level = Math.min(
          LEVELS - 1,
          Math.floor((peak / 255) ** 0.85 * LEVELS),
        );
        grid.glyph[i] = glyph;
        grid.tone[i] = HUE_OF_BITS[bits] * LEVELS + level;
      }
    }
  }

  show(grid: Grid) {
    const { glyph, tone } = grid;
    for (let i = 0; i < glyph.length; i++) {
      if (glyph[i] === EMPTY) continue;
      this.final.glyph[i] = glyph[i];
      this.final.tone[i] = tone[i];
    }
  }

  /**
   * Shows a grid coming apart into loose characters. `amount` says how far
   * gone each point is, from 0 (in place) to 1 (gone); `drift` is where the
   * characters are blown, in page pixels.
   */
  scatter(
    grid: Grid,
    amount: (x: number, y: number) => number,
    drift: (x: number, y: number) => [number, number],
  ) {
    const { cols, noise, cell, cellH } = this;
    for (let i = 0; i < grid.glyph.length; i++) {
      if (grid.glyph[i] === EMPTY) continue;
      const cx = i % cols;
      const cy = (i / cols) | 0;
      const px = cx * cell;
      const py = cy * cellH;
      const n = noise[i];
      const k = clamp(amount(px, py) * 1.7 - n * 0.7);
      if (k <= 0) {
        this.final.put(cx, cy, grid.glyph[i], grid.tone[i]);
        continue;
      }
      if (k >= 1) continue;
      const [dx, dy] = drift(px, py);
      const reach = k * k * (0.35 + n);
      const angle = n * 97 + k * 2.4;
      const spread = k * 90;
      this.loose(
        cx + Math.round((dx * reach + Math.cos(angle) * spread) / cell),
        cy + Math.round((dy * reach + Math.sin(angle) * spread) / cellH),
        grid.glyph[i],
        grid.tone[i],
        k,
        i,
      );
    }
  }

  /** A character in flight: dimmer and shuffled the further it has gone. */
  private loose(
    x: number,
    y: number,
    glyph: number,
    tone: number,
    k: number,
    seed: number,
  ) {
    const level = tone % LEVELS;
    const dimmed = Math.max(0, Math.round(level * (1 - k * 0.85)));
    const mixed =
      k > 0.3 ? 1 + ((seed + ((k * 9) | 0) * 31) % (GLYPHS.length - 1)) : glyph;
    this.final.put(x, y, mixed, tone - level + dimmed);
  }

  /**
   * Turns one picture into another by moving its characters: each one flies
   * to a place in the new picture, so nothing fades in from nowhere.
   */
  morph(from: Grid, to: Grid, progress: number, swell = 0.12) {
    if (progress <= 0) return this.show(from);
    if (progress >= 1) return this.show(to);
    const { rows, noise } = this;
    const a = this.order(from);
    const b = this.order(to);
    const total = Math.max(a.length, b.length);
    if (!a.length || !b.length) return this.show(progress < 0.5 ? from : to);

    for (let n = 0; n < total; n++) {
      const i = a[Math.floor((n * a.length) / total)];
      const j = b[Math.floor((n * b.length) / total)];
      const wait = noise[(n * 31) % noise.length] * 0.45;
      const e = ramp(progress, wait, wait + 0.55);
      const arch = Math.sin(e * Math.PI) * rows * swell;
      const turn = noise[(n * 17) % noise.length] * TAU;
      const ax = i % this.cols;
      const ay = (i / this.cols) | 0;
      const bx = j % this.cols;
      const by = (j / this.cols) | 0;
      const x = Math.round(ax + (bx - ax) * e + Math.cos(turn) * arch * 1.8);
      const y = Math.round(ay + (by - ay) * e + Math.sin(turn) * arch);
      const source = e < 0.5 ? from : to;
      const at = e < 0.5 ? i : j;
      const away = Math.sin(e * Math.PI);
      this.loose(x, y, source.glyph[at], source.tone[at], away * 0.6, n);
    }
  }

  /** Filled cells, column by column, so a morph reads as a sideways flow. */
  private order(grid: Grid): number[] {
    const list: number[] = [];
    for (let x = 0; x < this.cols; x++) {
      for (let y = 0; y < this.rows; y++) {
        const i = y * this.cols + x;
        if (grid.glyph[i] !== EMPTY) list.push(i);
      }
    }
    return list;
  }

  /** Cuts the canvas open wherever a grid was painted in `ion`. */
  cut(grid: Grid) {
    const { glyph, tone } = grid;
    const ion = HUES.indexOf('ion');
    for (let i = 0; i < glyph.length; i++) {
      if (glyph[i] !== EMPTY && Math.floor(tone[i] / LEVELS) === ion) {
        this.final.glyph[i] = OPEN;
      }
    }
  }

  /** Dims the characters under text, and pushes most of them out. */
  private hush(areas: QuietArea[]) {
    const { cols, rows, cell, cellH, final, noise } = this;
    const feather = this.compact ? 2.5 : 5;
    for (const [ax, ay, w, h, strength] of areas) {
      if (strength <= 0.01) continue;
      const x0 = ax / cell;
      const x1 = (ax + w) / cell;
      const y0 = ay / cellH;
      const y1 = (ay + h) / cellH;
      const top = Math.max(0, Math.floor(y0 - feather));
      const bottom = Math.min(rows, Math.ceil(y1 + feather));
      const left = Math.max(0, Math.floor(x0 - feather * 2));
      const right = Math.min(cols, Math.ceil(x1 + feather * 2));
      for (let y = top; y < bottom; y++) {
        for (let x = left; x < right; x++) {
          const i = y * cols + x;
          const glyph = final.glyph[i];
          if (glyph === EMPTY || glyph === OPEN) continue;
          const dx = Math.max(x0 - x, x - x1 + 1, 0) / 2;
          const dy = Math.max(y0 - y, y - y1 + 1, 0);
          const near = clamp(1 - Math.hypot(dx, dy) / feather);
          const keep = 1 - strength * near;
          if (noise[i] > keep * 1.25 + 0.1) {
            final.glyph[i] = EMPTY;
            continue;
          }
          const level = final.tone[i] % LEVELS;
          final.tone[i] += Math.floor(level * keep) - level;
        }
      }
    }
  }

  /** The pointer bends the characters around it, like a lens. */
  private bend([px, py, energy]: Frame['pointer']) {
    if (energy < 0.02) return;
    const { cols, final } = this;
    const cx = px / this.cell;
    const cy = py / this.cellH;
    const radius = LENS * (0.6 + energy * 0.4);
    const before = this.grid();
    before.glyph.set(final.glyph);
    before.tone.set(final.tone);
    for (let y = Math.floor(cy - radius); y <= cy + radius; y++) {
      for (let x = Math.floor(cx - radius * 2); x <= cx + radius * 2; x++) {
        if (x < 0 || y < 0 || x >= cols || y >= this.rows) continue;
        const dx = (x - cx) / 2;
        const dy = y - cy;
        const d = Math.hypot(dx, dy) / radius;
        if (d >= 1) continue;
        const pull = 1 - (1 - d) * 0.55 * energy;
        const sx = Math.round(cx + dx * 2 * pull);
        const sy = Math.round(cy + dy * pull);
        const to = y * cols + x;
        const from =
          clamp(sy, 0, this.rows - 1) * cols + clamp(sx, 0, cols - 1);
        final.glyph[to] = before.glyph[from];
        final.tone[to] = before.tone[from];
      }
    }
  }

  /** A slow twinkle over the characters. */
  private breathe() {
    const { final } = this;
    const beat = Math.floor(this.time * 5);
    for (let i = beat % 89; i < final.glyph.length; i += 89) {
      const level = final.tone[i] % LEVELS;
      if (final.glyph[i] !== EMPTY && level > 2) final.tone[i] -= 2;
    }
  }

  finish(pointer: Frame['pointer']) {
    this.bend(pointer);
    this.hush(this.quiet);
    this.breathe();
    this.blit();
  }

  blit() {
    const { cols, tileW, tileH, final, shown, screen, atlas } = this;
    screen.imageSmoothingEnabled = false;
    for (let i = 0; i < final.glyph.length; i++) {
      const glyph = final.glyph[i];
      const tone = final.tone[i];
      if (
        glyph === shown.glyph[i] &&
        (tone === shown.tone[i] || glyph === EMPTY || glyph === OPEN)
      ) {
        continue;
      }
      shown.glyph[i] = glyph;
      shown.tone[i] = tone;
      const x = (i % cols) * tileW;
      const y = ((i / cols) | 0) * tileH;
      if (glyph === OPEN) {
        screen.clearRect(x, y, tileW, tileH);
      } else {
        screen.drawImage(
          atlas,
          glyph * tileW,
          tone * tileH,
          tileW,
          tileH,
          x,
          y,
          tileW,
          tileH,
        );
      }
    }
  }
}

export type Scene = (engine: Engine, x: number) => void;
