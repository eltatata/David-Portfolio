/** Seconds the butterfly takes from its first frame to a usable page. */
const CURTAIN = 1.3;
/** The most that is left of it once the visitor does anything. */
const HURRY = 0.18;
const SKIPS = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;

/** A canvas that fills its host and is drawn from the worker. */
export function addCanvas(host: HTMLElement) {
  const canvas = document.createElement('canvas');
  canvas.className = 'block h-full w-full';
  host.append(canvas);
  return canvas.transferControlToOffscreen();
}

/**
 * The butterfly that opens the page, on the hero's `[data-curtain]`. It keeps
 * the time and tells globals.css, through `<html>`, what to show meanwhile.
 */
export function openEntrance() {
  const root = document.documentElement;
  const curtain = document.querySelector<HTMLElement>('[data-curtain]');
  // Whoever lands halfway down the page has no use for an entrance.
  let active =
    curtain !== null && window.scrollY < 8 && !('open' in root.dataset);
  let progress = 0;
  let last = 0;
  let hurried = false;
  let frames = 0;

  const hurry = () => {
    hurried = true;
  };
  const release = () => {
    for (const type of SKIPS) window.removeEventListener(type, hurry);
    curtain?.replaceChildren();
  };
  const finish = () => {
    active = false;
    root.dataset.open = '';
    release();
  };

  const canvas = active && curtain ? addCanvas(curtain) : null;
  if (active) {
    for (const type of SKIPS)
      window.addEventListener(type, hurry, { passive: true });
  } else finish();

  return {
    canvas,
    get active() {
      return active;
    },
    /** The worker can draw. */
    start() {
      if (!active || !curtain) return;
      // The curtain gave up waiting: the page is already open.
      if (getComputedStyle(curtain).visibility === 'hidden') return finish();
      root.dataset.opening = '';
      curtain.style.animation = 'none';
    },
    /** The worker says it has drawn a frame. */
    drawn() {
      if (!active || !curtain) return;
      // The plain cover goes only when the butterfly is surely on screen,
      // which is some frames after the worker has drawn it.
      if (++frames === 4) curtain.dataset.playing = '';
    },
    /** Progress for the next frame, or null once the page is open. */
    advance() {
      if (!active) return null;
      const now = performance.now() / 1000;
      if (last) progress += (now - last) / (hurried ? HURRY : CURTAIN);
      last = now;
      if (progress < 1) return progress;
      finish();
      return 1;
    },
    release,
  };
}
