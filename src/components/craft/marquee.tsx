'use client';

import { useRef, useState, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, MOTION_OK, ScrollTrigger } from '@/lib/motion/gsap';
import { voyage } from '@/lib/motion/voyage';

const PIXELS_PER_SECOND = 38;
const COPIES_IN_MOTION = 3;

export function Marquee({ children }: { children: ReactNode }) {
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  // The copies would triple the icons in the HTML, so the server sends one.
  const [copies, setCopies] = useState(1);

  useGSAP(
    () => {
      const el = track.current;
      const first = el?.firstElementChild;
      if (!el || !first) return;

      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const segment = first.getBoundingClientRect().width;
        if (!segment) return;
        setCopies(COPIES_IN_MOTION);

        const wrap = gsap.utils.wrap(-segment, 0);
        let offset = 0;
        let direction = 1;
        let scrollBoost = 0;

        const tick = (_time: number, delta: number) => {
          if (voyage.paused) return;
          const boost = gsap.utils.clamp(-3, 3, scrollBoost);
          const speed = PIXELS_PER_SECOND * (1 + Math.abs(boost));
          offset -= (speed / 1000) * delta * direction;
          gsap.set(el, { x: wrap(offset) });
          scrollBoost *= 0.92;
        };

        const trigger = ScrollTrigger.create({
          trigger: viewport.current,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => {
            direction = self.direction === -1 ? -1 : 1;
            scrollBoost = (self.getVelocity() / 900) * direction;
          },
          onToggle: (self) =>
            self.isActive ? gsap.ticker.add(tick) : gsap.ticker.remove(tick),
        });

        return () => {
          gsap.ticker.remove(tick);
          trigger.kill();
          gsap.set(el, { x: 0 });
          setCopies(1);
        };
      });

      return () => mm.revert();
    },
    { scope: viewport },
  );

  return (
    <div
      ref={viewport}
      className="relative w-full overflow-clip"
      aria-hidden="true"
    >
      <div
        ref={track}
        className="flex w-max will-change-transform motion-reduce:w-full"
      >
        {Array.from({ length: copies }, (_, i) => (
          <div
            key={i}
            className="flex shrink-0 items-center motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-4"
          >
            {children}
          </div>
        ))}
      </div>
    </div>
  );
}
