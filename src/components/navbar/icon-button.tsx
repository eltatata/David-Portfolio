import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export function IconButton({ className, ...props }: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-hairline text-muted-foreground transition-colors hover:border-foreground hover:text-foreground',
        className,
      )}
      {...props}
    />
  );
}
