'use client';

import React, { useRef, type ElementType } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, EASE } from '@/lib/motion/gsap';
import { cn } from '@/lib/utils';

interface SplitTextProps {
  text: string;
  className?: string;
  as?: ElementType;
}

export function SplitText({
  text,
  className,
  as: Tag = 'span',
}: SplitTextProps) {
  const ref = useRef<HTMLElement>(null);
  const words = text.split(' ').filter(Boolean);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const inner = ref.current?.querySelectorAll('[data-word-inner]');
        if (!inner?.length) return;

        gsap.from(inner, {
          yPercent: 115,
          duration: 1.05,
          ease: EASE.out,
          stagger: 0.055,
          scrollTrigger: { trigger: ref.current, start: 'top 88%', once: true },
        });
      });

      return () => mm.revert();
    },
    { scope: ref, dependencies: [text] },
  );

  return (
    <Tag ref={ref} className={cn(className)} aria-label={text}>
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          aria-hidden="true"
          className="inline-flex overflow-clip pb-[0.08em] align-bottom"
        >
          <span data-word-inner className="inline-block">
            {word}
          </span>
          {i < words.length - 1 ? (
            <span className="inline-block">&nbsp;</span>
          ) : null}
        </span>
      ))}
    </Tag>
  );
}
