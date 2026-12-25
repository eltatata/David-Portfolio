import type { Tech } from '@/lib/interfaces';

export function TechList({ items }: { items: readonly Tech[] }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1.5">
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
