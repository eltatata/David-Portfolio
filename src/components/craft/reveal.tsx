'use client';

import React, { useRef, type ElementType, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, DUR, EASE } from '@/lib/motion/gsap';
import { cn } from '@/lib/utils';

interface RevealProps {
  children: ReactNode;
  className?: string;
  as?: ElementType;
  delay?: number;
  distance?: number;
  stagger?: number;
}

export function Reveal({
  children,
  className,
  as: Tag = 'div',
  delay = 0,
  distance = 28,
  stagger,
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const targets =
          stagger != null && ref.current
            ? Array.from(ref.current.children)
            : ref.current;
        if (!targets) return;

        gsap.from(targets, {
          opacity: 0,
          y: distance,
          duration: DUR.base,
          ease: EASE.out,
          delay,
          stagger,
          scrollTrigger: {
            trigger: ref.current,
            start: 'top 88%',
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={cn(className)}>
      {children}
    </Tag>
  );
}
