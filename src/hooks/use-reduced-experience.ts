'use client';

import { useEffect, useState } from 'react';

/**
 * Decides whether to render the heavy WebGL/GSAP experience or a lightweight
 * fallback (no Canvas, minimal motion). Returns `null` until mounted so callers
 * can avoid a hydration mismatch / flash of the wrong experience.
 *
 * Falls back to the simplified version when ANY of these is true:
 *  - the user prefers reduced motion
 *  - the viewport is small (phones / small tablets)
 *  - the device reports few logical cores (low-power)
 */
export function useReducedExperience(): boolean | null {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const smallScreen = window.matchMedia('(max-width: 820px)');

    const compute = () => {
      const lowCores =
        typeof navigator !== 'undefined' &&
        typeof navigator.hardwareConcurrency === 'number' &&
        navigator.hardwareConcurrency <= 4;

      setReduced(reducedMotion.matches || smallScreen.matches || lowCores);
    };

    compute();
    reducedMotion.addEventListener('change', compute);
    smallScreen.addEventListener('change', compute);

    return () => {
      reducedMotion.removeEventListener('change', compute);
      smallScreen.removeEventListener('change', compute);
    };
  }, []);

  return reduced;
}
