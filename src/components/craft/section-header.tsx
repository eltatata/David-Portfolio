'use client';

import React from 'react';
import { Reveal } from '@/components/craft/reveal';
import { SplitText } from '@/components/craft/split-text';
import { cn } from '@/lib/utils';

interface SectionHeaderProps {
  title: string;
  legend: string;
  className?: string;
}

export function SectionHeader({
  title,
  legend,
  className,
}: SectionHeaderProps) {
  return (
    <Reveal
      className={cn(
        'rule flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 pt-5',
        className,
      )}
    >
      <SplitText
        as="h2"
        text={title}
        className="type-display type-display-lg block"
      />
      <span className="type-label text-muted-foreground">{legend}</span>
    </Reveal>
  );
}
