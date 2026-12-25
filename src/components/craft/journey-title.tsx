import React from 'react';

interface JourneyTitleProps {
  title: string;
  legend: string;
}

/** The title that opens a section: on its own first, then out of the way. */
export function JourneyTitle({ title, legend }: JourneyTitleProps) {
  return (
    <header
      data-title
      className="panel gutter pt-16 pinned:inset-x-0 pinned:top-[16svh] pinned:pt-0"
    >
      <div data-details className="w-fit">
        <h2 className="type-display type-display-lg">{title}</h2>
        <p className="type-label mt-4 text-muted-foreground">{legend}</p>
      </div>
    </header>
  );
}
