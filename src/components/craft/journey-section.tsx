import type { CSSProperties, ReactNode, Ref } from 'react';
import { LENGTH, type SectionKey } from '@/lib/ascii/score';

interface JourneySectionProps {
  ref: Ref<HTMLElement>;
  id: string;
  section: SectionKey;
  /** Where its anchor lands, in screens from the start. */
  titleAt?: number;
  children: ReactNode;
}

/** A section as tall as its score says, for `useJourney` to tie to the scroll. */
export function JourneySection({
  ref,
  id,
  section,
  titleAt = 0,
  children,
}: JourneySectionProps) {
  const style: CSSProperties & Record<`--${string}`, number> = {
    '--length': LENGTH[section],
    '--title-at': titleAt,
  };
  return (
    <section ref={ref} id={id} className="journey" style={style}>
      {children}
    </section>
  );
}
