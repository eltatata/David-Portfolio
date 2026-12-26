import { EMPTY } from './glyphs';
import { LEVELS } from './ink';

export class Grid {
  readonly glyph: Uint8Array;
  readonly tone: Uint8Array;

  constructor(
    readonly cols: number,
    readonly rows: number,
  ) {
    this.glyph = new Uint8Array(cols * rows);
    this.tone = new Uint8Array(cols * rows);
  }

  clear() {
    this.glyph.fill(EMPTY);
  }

  putUnlessDimmer(x: number, y: number, glyph: number, tone: number) {
    if (x < 0 || y < 0 || x >= this.cols || y >= this.rows) return;
    const i = y * this.cols + x;
    if (this.glyph[i] !== EMPTY && this.tone[i] % LEVELS > tone % LEVELS) {
      return;
    }
    this.glyph[i] = glyph;
    this.tone[i] = tone;
  }
}
