import type { SectionKey } from '@/lib/ascii/score';
import { cn } from '@/lib/utils';

interface StillProps {
  section: SectionKey;
  at: number;
  className?: string;
}

/** Stays empty until `exhibit`, in the conductor, draws the scene in it. */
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
