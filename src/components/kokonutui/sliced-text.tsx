'use client';

import React from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

interface SlicedTextProps {
  text: string;
  className?: string;
  containerClassName?: string;
  splitSpacing?: number;
}

export default function SlicedText({
  text,
  className,
  containerClassName,
  splitSpacing = 8,
}: SlicedTextProps) {
  const transition = { duration: 0.4, ease: [0.16, 1, 0.3, 1] as const };

  return (
    <motion.span
      className={cn('relative inline-block', containerClassName)}
      initial="rest"
      whileHover="joined"
      whileFocus="joined"
    >
      <motion.span
        aria-hidden="true"
        className={cn('absolute inset-0 block', className)}
        transition={transition}
        variants={{
          rest: { clipPath: 'inset(0 0 50% 0)', y: -splitSpacing / 2 },
          joined: { clipPath: 'inset(0 0 50% 0)', y: 0 },
        }}
      >
        {text}
      </motion.span>

      <motion.span
        aria-hidden="true"
        className={cn('absolute inset-0 block', className)}
        transition={transition}
        variants={{
          rest: { clipPath: 'inset(50% 0 0 0)', y: splitSpacing / 2 },
          joined: { clipPath: 'inset(50% 0 0 0)', y: 0 },
        }}
      >
        {text}
      </motion.span>

      <span className={cn('invisible block', className)}>{text}</span>
    </motion.span>
  );
}
