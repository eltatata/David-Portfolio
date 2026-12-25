import React from 'react';
import type { TechStack } from '@/lib/interfaces';
import { cn } from '@/lib/utils';

interface TechListProps {
  items: TechStack[];
  className?: string;
}

export function TechList({ items, className }: TechListProps) {
  return (
    <div className={cn('flex flex-wrap gap-x-4 gap-y-1.5', className)}>
      {items.map((tech) => (
        <span
          key={tech.name}
          className="type-label flex items-center gap-1.5 text-muted-foreground"
        >
          <tech.icon className="h-3 w-3" aria-hidden="true" />
          {tech.name}
        </span>
      ))}
    </div>
  );
}
