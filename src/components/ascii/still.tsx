import React from 'react';
import type { SectionKey } from '@/lib/ascii/score';
import { cn } from '@/lib/utils';

interface StillProps {
  section: SectionKey;
  /** Moment of the scene to draw, in screens from its start. */
  at: number;
  className?: string;
}

/** A scene drawn once, for pages that flow. Filled by `AsciiStage`. */
export function Still({ section, at, className }: StillProps) {
  return (
    <div
      data-still={section}
      data-at={at}
      aria-hidden="true"
      className={cn(
        'h-72 w-full overflow-clip sm:h-96 pinned:hidden',
        className,
      )}
    />
  );
}
