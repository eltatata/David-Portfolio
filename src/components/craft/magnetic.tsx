'use client';

import { useRef, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, MOTION_OK } from '@/lib/motion/gsap';

/** How far the pointer pulls, in pixels. */
const STRENGTH = 14;

/** Attracts what it wraps to the mouse. */
export function Magnetic({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      const mm = gsap.matchMedia();

      mm.add(`${MOTION_OK} and (hover: hover) and (pointer: fine)`, () => {
        const xTo = gsap.quickTo(el, 'x', {
          duration: 0.5,
          ease: 'power3.out',
        });
        const yTo = gsap.quickTo(el, 'y', {
          duration: 0.5,
          ease: 'power3.out',
        });

        const onMove = (event: PointerEvent) => {
          const rect = el.getBoundingClientRect();
          const relX = event.clientX - (rect.left + rect.width / 2);
          const relY = event.clientY - (rect.top + rect.height / 2);
          xTo((relX / (rect.width / 2)) * STRENGTH);
          yTo((relY / (rect.height / 2)) * STRENGTH);
        };

        const onLeave = () => {
          xTo(0);
          yTo(0);
        };

        el.addEventListener('pointermove', onMove);
        el.addEventListener('pointerleave', onLeave);

        return () => {
          el.removeEventListener('pointermove', onMove);
          el.removeEventListener('pointerleave', onLeave);
          gsap.set(el, { x: 0, y: 0 });
        };
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <span ref={ref} className="inline-flex">
      {children}
    </span>
  );
}
