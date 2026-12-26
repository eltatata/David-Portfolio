const CURTAIN_SECONDS = 1.3;
const HURRIED_SECONDS = 0.18;
const SKIPS = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;

export function addCanvas(host: HTMLElement) {
  const canvas = document.createElement('canvas');
  canvas.className = 'block h-full w-full';
  host.append(canvas);
  return canvas.transferControlToOffscreen();
}

/** globals.css hides and shows the text from the state this sets on `<html>`. */
export function openEntrance() {
  const root = document.documentElement;
  const curtain = document.querySelector<HTMLElement>('[data-curtain]');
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
    start() {
      if (!active || !curtain) return;
      // The CSS timeout has already opened the page.
      if (getComputedStyle(curtain).visibility === 'hidden') return finish();
      root.dataset.opening = '';
      curtain.style.animation = 'none';
    },
    drawn() {
      if (!active || !curtain) return;
      // A frame reaches the screen some time after the worker has drawn it.
      if (++frames === 4) curtain.dataset.playing = '';
    },
    advance() {
      if (!active) return null;
      const now = performance.now() / 1000;
      if (last)
        progress +=
          (now - last) / (hurried ? HURRIED_SECONDS : CURTAIN_SECONDS);
      last = now;
      if (progress < 1) return progress;
      finish();
      return 1;
    },
    release,
  };
}
