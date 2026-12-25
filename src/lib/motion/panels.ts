import type { QuietArea } from '@/lib/ascii/engine';
import { presence } from '@/lib/ascii/score';
import { clamp, ramp } from '@/lib/math';
import { voyage } from '@/lib/motion/voyage';

/** How calm the canvas gets under text: 1 would erase it. */
const CALM = 0.94;

/** Box of an element relative to the pinned stage that holds it. */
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
  /** The part that arrives late on small screens and may not fit. */
  details: HTMLElement;
  overflow: number;
  /** Where the canvas calms down with the panel: its `[data-calm]` parts. */
  areas: StageBox[];
  /** Where it calms down with the details, when they come on their own. */
  lateArea: StageBox | null;
  shown: number;
}

export interface Cue {
  camera: number;
  /** Opacity of the section title. */
  title?: number;
  /** Progress around each stop, from 0 to 1. Complete unless it is given. */
  progress?: (stop: number) => number;
  /** Transform of a panel at a distance from the camera, in stops. */
  travel: (distance: number) => string;
  /** Opacity of whatever stays on stage for the whole journey. */
  frame?: number;
}

const setShown = (element: HTMLElement, shown: number) => {
  element.style.opacity = String(shown);
  element.style.pointerEvents = shown > 0.6 ? 'auto' : 'none';
};

/**
 * The text of a pinned section: a `[data-title]`, one `[data-panel]` per stop
 * and an optional `[data-frame]`. Shows what the camera is on and asks the
 * canvas for calm underneath.
 */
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
    // Long text moves inside its own window, never over the figure.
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
      areas: own || calm.length ? calm : [text],
      lateArea: own ? text : null,
      shown: -1,
    };
  }

  place({ camera, travel, title = 0, frame = 0, progress = () => 1 }: Cue) {
    const compact = window.innerWidth < 1024;

    this.fade('title', this.title, title);
    this.fade('frame', this.frame, frame);

    this.panels.forEach((panel, i) => {
      const shown = presence(camera, i);
      if (shown === 0 && panel.shown === 0) return;
      panel.shown = shown;
      const { element, details, overflow } = panel;
      const at = progress(i);
      // On small screens the figure has the stage first; the text follows.
      const late = compact ? ramp(at, 0.12, 0.24) : 1;
      const read = overflow * clamp((at - 0.38) / 0.34);

      setShown(element, shown);
      element.style.transform = travel(i - camera);
      if (details !== element) {
        const shift = (1 - late) * 32 - read;
        const window = details.parentElement?.style;
        window?.setProperty('--shift', `${read}px`);
        window?.setProperty('--rest', `${overflow - read}px`);
        details.style.opacity = String(late);
        details.style.transform = `translate3d(0,${shift}px,0)`;
      }
      // Images show whole as they are read: they pan with it.
      element.style.setProperty('--read', String(clamp((at - 0.3) / 0.4)));
      this.hush(String(i), panel, shown, shown * late);
    });
  }

  private fade(id: string, panel: Panel | null, shown: number) {
    if (!panel || panel.shown === shown) return;
    panel.shown = shown;
    setShown(panel.element, shown);
    this.hush(id, panel, shown);
  }

  private hush(id: string, panel: Panel, shown: number, late = shown) {
    const { areas, lateArea } = panel;
    areas.forEach((box, i) => this.calm(`${id}-${i}`, box, shown));
    if (lateArea) this.calm(`${id}-late`, lateArea, late);
  }

  private calm(id: string, { x, y, w, h }: StageBox, shown: number) {
    // Whatever this screen size hides has no box, and no place to calm.
    if (w === 0) return;
    const key = `${this.name}-${id}`;
    // Calm arrives before the text does.
    const calm = Math.min(1, shown * 2) * CALM;
    const quiet: QuietArea = [x, y, w, h, calm];
    if (shown > 0) voyage.quiet.set(key, quiet);
    else voyage.quiet.delete(key);
  }

  /** Leaves no trace on the elements, for when the page stops being pinned. */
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
