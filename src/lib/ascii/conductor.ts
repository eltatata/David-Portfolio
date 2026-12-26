import { gsap, ScrollTrigger } from '@/lib/motion/gsap';
import { boxInStage } from '@/lib/motion/panels';
import { voyage, whereabouts } from '@/lib/motion/voyage';
import type { Layout, Theme } from './engine';
import { addCanvas, openEntrance } from './entrance';
import { HUES } from './ink';
import { SECTIONS, type SectionKey } from './score';
import type { FromWorker, ToWorker } from './worker';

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
    // The rules of a sheet from another origin, such as the one a browser
    // translator adds, can't be read.
    if (sheet.href && new URL(sheet.href).origin !== location.origin) continue;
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

export function conduct(host: HTMLElement) {
  const theme = readTheme();
  const worker = createWorker();
  const send = (message: ToWorker, transfer: Transferable[] = []) =>
    worker.postMessage(message, transfer);

  let ready = false;
  let busy = false;
  let clock = 0;
  let sentAt = 0;
  let sentX = -1;
  const pointer = { x: 0, y: 0, energy: 0 };

  const entrance = openEntrance();
  const canvas = addCanvas(host);
  send(
    {
      type: 'start',
      canvas,
      curtain: entrance.canvas,
      theme,
      font: fontUrl(theme.family),
      layout: readLayout(host),
    },
    entrance.canvas ? [canvas, entrance.canvas] : [canvas],
  );

  const forceNextFrame = () => {
    sentX = -1;
  };
  const relayout = () => {
    send({ type: 'layout', layout: readLayout(host) });
    forceNextFrame();
  };

  worker.onmessage = ({ data }: MessageEvent<FromWorker>) => {
    if (data.type === 'ready') {
      entrance.start();
      // Whatever changed while the worker was loading didn't reach it.
      relayout();
      ready = true;
      return;
    }
    busy = false;
    if (!data.complete) forceNextFrame();
    entrance.drawn();
  };

  const tick = (_time: number, delta: number) => {
    if (!voyage.paused) clock += delta / 1000;
    if (!ready || busy || document.hidden) return;
    const { section, x } = whereabouts();
    const position = SECTIONS.indexOf(section) * 100 + x;
    pointer.energy *= 0.95;
    const still =
      position === sentX && pointer.energy < 0.02 && !entrance.active;
    if (still && (voyage.paused || clock - sentAt < 1 / IDLE_FPS)) return;

    busy = true;
    sentAt = clock;
    sentX = position;
    send({
      type: 'frame',
      frame: {
        time: clock,
        section,
        x,
        pointer: [pointer.x, pointer.y, pointer.energy],
        quiet: [...voyage.quiet.values()],
        curtain: entrance.advance(),
      },
    });
  };
  gsap.ticker.add(tick);

  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.energy = 1;
  };
  window.addEventListener('pointermove', onPointer, { passive: true });

  ScrollTrigger.addEventListener('refresh', relayout);

  return () => {
    gsap.ticker.remove(tick);
    ScrollTrigger.removeEventListener('refresh', relayout);
    window.removeEventListener('pointermove', onPointer);
    entrance.release();
    worker.terminate();
    host.replaceChildren();
  };
}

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
    const canvas = addCanvas(slot);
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
