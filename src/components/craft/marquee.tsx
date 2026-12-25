'use client';

import React, { useRef, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger } from '@/lib/motion/gsap';
import { cn } from '@/lib/utils';

interface MarqueeProps {
  children: ReactNode;
  className?: string;
  speed?: number;
  repeat?: number;
}

export function Marquee({
  children,
  className,
  speed = 42,
  repeat = 3,
}: MarqueeProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = track.current;
      if (!el) return;

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const segment = el.scrollWidth / repeat;
        if (!segment) return;

        const wrap = gsap.utils.wrap(-segment, 0);
        let offset = 0;
        let direction = 1;
        let scrollBoost = 0;

        const tick = (_time: number, delta: number) => {
          const boost = gsap.utils.clamp(-3, 3, scrollBoost);
          offset -=
            ((speed * (1 + Math.abs(boost))) / 1000) * delta * direction;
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
        };
      });

      return () => mm.revert();
    },
    { scope: viewport },
  );

  return (
    <div
      ref={viewport}
      className={cn('relative w-full overflow-clip', className)}
      aria-hidden="true"
    >
      <div
        ref={track}
        className="flex w-max will-change-transform motion-reduce:w-full"
      >
        {Array.from({ length: repeat }, (_, i) => (
          <div
            key={i}
            // Without motion one copy is enough, wrapped so all of it shows.
            className="flex shrink-0 items-center motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-4 motion-reduce:not-first:hidden"
          >
            {children}
          </div>
        ))}
      </div>
    </div>
  );
}
