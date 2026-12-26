import type { QuietArea } from '@/lib/ascii/engine';
import { presence } from '@/lib/ascii/score';
import { clamp, ramp } from '@/lib/math';
import { voyage } from '@/lib/motion/voyage';

const CALM = 0.94;

export function boxInStage(element: Element) {
  const stage = element.closest('[data-stage]');
  const box = element.getBoundingClientRect();
  const origin = stage?.getBoundingClientRect();
  return {
    x: box.left - (origin?.left ?? 0),
    y: box.top - (origin?.top ?? 0),
    w: box.width,
    h: box.height,
  };
}

type StageBox = ReturnType<typeof boxInStage>;

interface Panel {
  element: HTMLElement;
  details: HTMLElement;
  overflow: number;
  calmAreas: StageBox[];
  detailsArea: StageBox | null;
  shown: number;
}

export interface Cue {
  camera: number;
  titleOpacity?: number;
  progress?: (stop: number) => number;
  travel: (distance: number) => string;
  frameOpacity?: number;
}

const setShown = (element: HTMLElement, shown: number) => {
  element.style.opacity = String(shown);
  element.style.pointerEvents = shown > 0.6 ? 'auto' : 'none';
};

export class Cast {
  private panels: Panel[] = [];
  private title: Panel | null = null;
  private frame: Panel | null = null;

  constructor(
    private readonly root: HTMLElement,
    private readonly name: string,
  ) {}

  measure() {
    const find = (selector: string) => [
      ...this.root.querySelectorAll<HTMLElement>(selector),
    ];
    const [frame] = find('[data-frame]');
    const [title] = find('[data-title]');
    this.frame = frame ? this.read(frame) : null;
    this.title = title ? this.read(title) : null;
    this.panels = find('[data-panel]').map((el) => this.read(el));
  }

  private read(element: HTMLElement): Panel {
    const details =
      element.querySelector<HTMLElement>('[data-details]') ?? element;
    element.style.transform = '';
    details.style.transform = '';
    const window = element.querySelector('[data-window]');
    const limit = boxInStage(window ?? element);
    const box = boxInStage(details);
    const bottom = limit.y + limit.h;
    const overflow = Math.max(0, Math.ceil(box.y + box.h - bottom));
    window?.toggleAttribute('data-cut', overflow > 1);
    const text = { ...box, h: Math.min(box.h, bottom - box.y) };
    const calm = [...element.querySelectorAll('[data-calm]')].map(boxInStage);
    const own = details !== element;
    return {
      element,
      details,
      overflow,
      calmAreas: own || calm.length ? calm : [text],
      detailsArea: own ? text : null,
      shown: -1,
    };
  }

  place({
    camera,
    travel,
    titleOpacity = 0,
    frameOpacity = 0,
    progress = () => 1,
  }: Cue) {
    const compact = window.innerWidth < 1024;

    this.fade('title', this.title, titleOpacity);
    this.fade('frame', this.frame, frameOpacity);

    this.panels.forEach((panel, i) => {
      const shown = presence(camera, i);
      if (shown === 0 && panel.shown === 0) return;
      panel.shown = shown;
      const { element, details, overflow } = panel;
      const at = progress(i);
      const detailsShown = compact ? ramp(at, 0.12, 0.24) : 1;
      const read = overflow * clamp((at - 0.38) / 0.34);

      setShown(element, shown);
      element.style.transform = travel(i - camera);
      if (details !== element) {
        const shift = (1 - detailsShown) * 32 - read;
        const window = details.parentElement?.style;
        window?.setProperty('--shift', `${read}px`);
        window?.setProperty('--rest', `${overflow - read}px`);
        details.style.opacity = String(detailsShown);
        details.style.transform = `translate3d(0,${shift}px,0)`;
      }
      element.style.setProperty('--read', String(clamp((at - 0.3) / 0.4)));
      this.hush(String(i), panel, shown, shown * detailsShown);
    });
  }

  private fade(id: string, panel: Panel | null, shown: number) {
    if (!panel || panel.shown === shown) return;
    panel.shown = shown;
    setShown(panel.element, shown);
    this.hush(id, panel, shown);
  }

  private hush(
    id: string,
    { calmAreas, detailsArea }: Panel,
    shown: number,
    detailsShown = shown,
  ) {
    calmAreas.forEach((box, i) => this.calm(`${id}-${i}`, box, shown));
    if (detailsArea) this.calm(`${id}-details`, detailsArea, detailsShown);
  }

  private calm(id: string, { x, y, w, h }: StageBox, shown: number) {
    // Whatever this screen size hides has no box.
    if (w === 0) return;
    const key = `${this.name}-${id}`;
    // Calm arrives before the text does.
    const calm = Math.min(1, shown * 2) * CALM;
    const quiet: QuietArea = [x, y, w, h, calm];
    if (shown > 0) voyage.quiet.set(key, quiet);
    else voyage.quiet.delete(key);
  }

  release() {
    for (const panel of [this.title, this.frame, ...this.panels]) {
      if (!panel) continue;
      const { element, details } = panel;
      for (const { style } of [element, details]) {
        style.opacity = '';
        style.transform = '';
        style.pointerEvents = '';
      }
      element.style.removeProperty('--read');
      details.parentElement?.style.removeProperty('--shift');
      details.parentElement?.style.removeProperty('--rest');
      element.querySelector('[data-cut]')?.removeAttribute('data-cut');
    }
    for (const key of voyage.quiet.keys()) {
      if (key.startsWith(this.name)) voyage.quiet.delete(key);
    }
  }
}
