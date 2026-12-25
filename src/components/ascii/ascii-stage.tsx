'use client';

import React, { useEffect, useRef } from 'react';
import { gsap } from '@/lib/motion/gsap';
import { PINNED } from '@/lib/motion/voyage';

/**
 * The canvas behind the page. It also runs the butterfly on the hero's
 * `[data-curtain]` and, on a page that flows, fills the `Still` slots.
 */
export function AsciiStage() {
  const scene = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof OffscreenCanvas === 'undefined') return;
    const mm = gsap.matchMedia();

    const load = (
      start: (m: typeof import('@/lib/ascii/conductor')) => () => void,
    ) => {
      let stop: (() => void) | null = null;
      let cancelled = false;
      import('@/lib/ascii/conductor').then((module) => {
        if (!cancelled) stop = start(module);
      });
      return () => {
        cancelled = true;
        stop?.();
      };
    };

    mm.add({ pinned: PINNED, any: 'all' }, ({ conditions }) =>
      load((m) =>
        conditions?.pinned && scene.current
          ? m.conduct(scene.current)
          : m.exhibit(),
      ),
    );

    return () => mm.revert();
  }, []);

  return (
    <div
      ref={scene}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 hidden h-lvh w-full pinned:block"
    />
  );
}
