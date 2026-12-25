import { gsap, ScrollTrigger } from '@/lib/motion/gsap';
import { boxInStage } from '@/lib/motion/panels';
import { voyage, whereabouts } from '@/lib/motion/voyage';
import type { Layout, Theme } from './engine';
import { HUES } from './ink';
import { SECTIONS, type SectionKey } from './score';
import type { FromWorker, ToWorker } from './worker';

/** Seconds the butterfly takes from its first frame to a usable page. */
const CURTAIN = 1.3;
const HURRY = 0.18;
/** Frames per second when nothing moves but the ambient drift. */
const IDLE_FPS = 20;

const createWorker = () =>
  new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });

function readTheme(): Theme {
  const css = getComputedStyle(document.documentElement);
  const token = (name: string) => css.getPropertyValue(name).trim();
  return {
    family: getComputedStyle(document.body).fontFamily,
    background: token('--background'),
    tones: HUES.map((hue) => token(`--tone-${hue}`)),
  };
}

/** The worker has no access to the page's fonts, only to their files. */
function fontUrl(family: string): string | null {
  const name = family.split(',')[0].replaceAll('"', '');
  for (const sheet of document.styleSheets) {
    for (const rule of sheet.cssRules) {
      if (!(rule instanceof CSSFontFaceRule)) continue;
      const { style } = rule;
      if (style.getPropertyValue('font-family').replaceAll('"', '') !== name)
        continue;
      const range = style.getPropertyValue('unicode-range').toUpperCase();
      if (!/U\+0(000)?-(00)?FF/.test(range)) continue;
      const src = style.getPropertyValue('src').match(/url\("?([^")]+)"?\)/);
      if (src) return new URL(src[1], sheet.href ?? location.href).href;
    }
  }
  return null;
}

function addCanvas(host: HTMLElement) {
  const canvas = document.createElement('canvas');
  canvas.className = 'block h-full w-full';
  host.append(canvas);
  return canvas;
}

function readLayout(host: HTMLElement): Layout {
  const { clientWidth: width, clientHeight: height } = host;
  const boxOf = (key: SectionKey) => {
    const slot = document.querySelector(`[data-figure="${key}"]`);
    return slot ? boxInStage(slot) : { x: 0, y: 0, w: width, h: height };
  };
  const boxes = {
    about: boxOf('about'),
    experience: boxOf('experience'),
    projects: boxOf('projects'),
    contact: boxOf('contact'),
  };
  return { width, height, dpr: window.devicePixelRatio, boxes };
}

/** Runs the pinned page: one canvas behind everything, plus the curtain. */
export function conduct(host: HTMLElement) {
  const theme = readTheme();
  const worker = createWorker();
  const send = (message: ToWorker, transfer: Transferable[] = []) =>
    worker.postMessage(message, transfer);

  let ready = false;
  let busy = false;
  let sentAt = 0;
  let sentX = -1;
  const pointer = { x: 0, y: 0, energy: 0 };

  // Whoever lands halfway down the page has no use for an entrance.
  const root = document.documentElement;
  const curtain = document.querySelector<HTMLElement>('[data-curtain]');
  let opening =
    curtain !== null && window.scrollY < 8 && !('open' in root.dataset);
  let progress = 0;
  let openedAt = 0;
  let hurried = false;
  let drawn = 0;
  const hurry = () => {
    hurried = true;
  };
  const skips = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
  if (opening) {
    for (const type of skips)
      window.addEventListener(type, hurry, { passive: true });
  } else {
    root.dataset.open = '';
  }

  const canvas = addCanvas(host).transferControlToOffscreen();
  const veil =
    opening && curtain ? addCanvas(curtain).transferControlToOffscreen() : null;
  send(
    {
      type: 'start',
      canvas,
      curtain: veil,
      theme,
      font: fontUrl(theme.family),
      layout: readLayout(host),
    },
    veil ? [canvas, veil] : [canvas],
  );

  const endOpening = () => {
    opening = false;
    root.dataset.open = '';
    curtain?.replaceChildren();
    for (const type of skips) window.removeEventListener(type, hurry);
  };

  worker.onmessage = ({ data }: MessageEvent<FromWorker>) => {
    if (data.type === 'ready') {
      // The curtain gave up waiting: the page is already open.
      if (curtain && getComputedStyle(curtain).visibility === 'hidden') {
        endOpening();
      }
      if (opening) root.dataset.opening = '';
      if (curtain) curtain.style.animation = 'none';
      ready = true;
      host.dataset.ready = '';
      return;
    }
    busy = false;
    // The plain cover goes only when the butterfly is surely on screen, which
    // is some frames after the worker says it has drawn it.
    if (opening && curtain && ++drawn === 4) curtain.dataset.playing = '';
  };

  const tick = (time: number) => {
    if (!ready || busy || document.hidden) return;
    const { section, x } = whereabouts();
    const position = SECTIONS.indexOf(section) * 100 + x;
    pointer.energy *= 0.95;
    const still = position === sentX && pointer.energy < 0.02 && !opening;
    if (still && time - sentAt < 1 / IDLE_FPS) return;

    let veilAt: number | null = null;
    if (opening) {
      const now = performance.now() / 1000;
      if (!openedAt) openedAt = now;
      progress += (now - openedAt) / (hurried ? HURRY : CURTAIN);
      openedAt = now;
      veilAt = Math.min(1, progress);
    }
    busy = true;
    sentAt = time;
    sentX = position;
    send({
      type: 'frame',
      frame: {
        time,
        section,
        x,
        pointer: [pointer.x, pointer.y, pointer.energy],
        quiet: [...voyage.quiet.values()],
        curtain: veilAt,
      },
    });
    if (veilAt === 1) endOpening();
  };
  gsap.ticker.add(tick);

  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.energy = 1;
  };
  window.addEventListener('pointermove', onPointer, { passive: true });

  const relayout = () => send({ type: 'layout', layout: readLayout(host) });
  ScrollTrigger.addEventListener('refresh', relayout);

  return () => {
    gsap.ticker.remove(tick);
    ScrollTrigger.removeEventListener('refresh', relayout);
    window.removeEventListener('pointermove', onPointer);
    for (const type of skips) window.removeEventListener(type, hurry);
    worker.terminate();
    host.replaceChildren();
    delete host.dataset.ready;
    curtain?.replaceChildren();
  };
}

/** Draws the still figures of a page that flows, as each one comes near. */
export function exhibit() {
  const theme = readTheme();
  const font = fontUrl(theme.family);
  let worker: Worker | null = null;

  const show = (slot: Element) => {
    if (!(slot instanceof HTMLElement)) return;
    const section = SECTIONS.find((key) => key === slot.dataset.still);
    if (!section) return;
    slot.replaceChildren();
    const { clientWidth: width, clientHeight: height } = slot;
    const canvas = addCanvas(slot).transferControlToOffscreen();
    const box = { x: 0, y: 0, w: width, h: height };
    const message: ToWorker = {
      type: 'still',
      canvas,
      theme,
      font,
      section,
      x: Number(slot.dataset.at),
      layout: {
        width,
        height,
        dpr: window.devicePixelRatio,
        boxes: { about: box, experience: box, projects: box, contact: box },
      },
    };
    worker ??= createWorker();
    worker.postMessage(message, [canvas]);
  };

  const widths = new WeakMap<Element, number>();
  const sizes = new ResizeObserver((entries) => {
    for (const { target, contentRect } of entries) {
      if (!widths.has(target) || widths.get(target) === contentRect.width)
        continue;
      widths.set(target, contentRect.width);
      show(target);
    }
  });
  const near = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting || widths.has(target)) continue;
        widths.set(target, target.clientWidth);
        show(target);
      }
    },
    { rootMargin: '50%' },
  );
  const slots = document.querySelectorAll<HTMLElement>('[data-still]');
  for (const slot of slots) {
    near.observe(slot);
    sizes.observe(slot);
  }

  return () => {
    near.disconnect();
    sizes.disconnect();
    worker?.terminate();
    for (const slot of slots) slot.replaceChildren();
  };
}
