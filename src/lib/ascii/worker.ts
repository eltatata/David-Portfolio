import {
  Engine,
  type Frame,
  type Layout,
  type Scene,
  type Theme,
} from './engine';
import { SECTIONS, type SectionKey } from './score';
import { butterfly } from './scenes/butterfly';

export type ToWorker =
  | {
      type: 'start';
      canvas: OffscreenCanvas;
      curtain: OffscreenCanvas | null;
      theme: Theme;
      font: string | null;
      layout: Layout;
    }
  | { type: 'layout'; layout: Layout }
  | { type: 'frame'; frame: Frame }
  /** Draws one scene, once, on a canvas of its own. */
  | {
      type: 'still';
      canvas: OffscreenCanvas;
      theme: Theme;
      font: string | null;
      layout: Layout;
      section: SectionKey;
      x: number;
    };

/** Sent back when a message has been drawn, so frames never pile up. */
export type FromWorker = { type: 'ready' } | { type: 'drawn' };

interface WorkerScope {
  fonts: FontFaceSet;
  postMessage(message: FromWorker): void;
  onmessage: (event: MessageEvent<ToWorker>) => void;
}
declare const self: WorkerScope;

const loaders: Record<SectionKey, () => Promise<Scene>> = {
  about: () => import('./scenes/about').then((m) => m.about),
  experience: () => import('./scenes/experience').then((m) => m.experience),
  projects: () => import('./scenes/projects').then((m) => m.projects),
  contact: () => import('./scenes/contact').then((m) => m.contact),
};

const scenes: Partial<Record<SectionKey, Scene>> = {};
const pending: Partial<Record<SectionKey, Promise<Scene>>> = {};

const load = (key: SectionKey) =>
  (pending[key] ??= loaders[key]().then((scene) => (scenes[key] = scene)));

let main: Engine | null = null;
let curtain: Engine | null = null;
let fontReady: Promise<unknown> | null = null;

const post = (message: FromWorker) => self.postMessage(message);

function loadFont(theme: Theme, url: string | null) {
  if (!url) return Promise.resolve();
  const face = new FontFace(theme.family.split(',')[0], `url(${url})`, {
    weight: '100 800',
  });
  return face
    .load()
    .then((loaded) => self.fonts.add(loaded))
    .catch((error) => console.warn('Drawing without the page font:', error));
}

function drawCurtain(progress: number) {
  if (!curtain) return;
  if (progress >= 1) {
    curtain = null;
    return;
  }
  curtain.begin(progress);
  butterfly(curtain, progress);
  curtain.blit();
}

function draw(frame: Frame) {
  if (!main) return;
  const scene = scenes[frame.section];
  if (scene) {
    main.begin(frame.time, frame.quiet);
    scene(main, frame.x);
    main.finish(frame.pointer);
  }
  if (frame.curtain !== null) drawCurtain(frame.curtain);
  const next = SECTIONS[SECTIONS.indexOf(frame.section) + 1];
  void load(frame.section);
  if (next) void load(next);
  post({ type: 'drawn' });
}

self.onmessage = async ({ data }: MessageEvent<ToWorker>) => {
  switch (data.type) {
    case 'start': {
      await (fontReady ??= loadFont(data.theme, data.font));
      if (data.curtain) {
        curtain = new Engine(data.curtain, data.theme);
        curtain.resize(data.layout);
      }
      main = new Engine(data.canvas, data.theme);
      main.resize(data.layout);
      post({ type: 'ready' });
      break;
    }
    case 'layout':
      main?.resize(data.layout);
      break;
    case 'frame':
      draw(data.frame);
      break;
    case 'still': {
      await (fontReady ??= loadFont(data.theme, data.font));
      const scene = await load(data.section);
      const engine = new Engine(data.canvas, data.theme);
      engine.resize(data.layout);
      engine.begin(0);
      scene(engine, data.x);
      engine.blit();
      break;
    }
  }
};
