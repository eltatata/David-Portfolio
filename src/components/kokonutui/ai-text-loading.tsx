'use client';

import { AnimatePresence, motion } from 'motion/react';
import React, { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface AITextLoadingProps {
  texts: string[];
  className?: string;
  interval?: number;
}

export default function AITextLoading({
  texts,
  className,
  interval = 1800,
}: AITextLoadingProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (texts.length <= 1) return;
    const timer = setInterval(
      () => setIndex((prev) => (prev + 1) % texts.length),
      interval,
    );
    return () => clearInterval(timer);
  }, [interval, texts.length]);

  return (
    <span className="relative inline-flex overflow-clip">
      <AnimatePresence mode="wait">
        <motion.span
          animate={{ opacity: 1, y: 0 }}
          className={cn('block whitespace-nowrap', className)}
          exit={{ opacity: 0, y: -14 }}
          initial={{ opacity: 0, y: 14 }}
          key={index}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        >
          {texts[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
