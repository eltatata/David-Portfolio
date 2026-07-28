'use client';

import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface Point {
  x: number;
  y: number;
}

interface PathData {
  id: string;
  d: string;
  opacity: number;
  width: number;
}

function generateAestheticPath(
  index: number,
  position: number,
  type: 'primary' | 'secondary',
): string {
  const baseAmplitude = type === 'primary' ? 150 : 100;
  const phase = index * 0.2;
  const points: Point[] = [];
  const segments = type === 'primary' ? 10 : 8;

  const startX = 2400;
  const startY = 800;
  const endX = -2400;
  const endY = -800 + index * 25;

  for (let i = 0; i <= segments; i++) {
    const progress = i / segments;
    const eased = 1 - (1 - progress) ** 2;

    const baseX = startX + (endX - startX) * eased;
    const baseY = startY + (endY - startY) * eased;

    const amplitudeFactor = 1 - eased * 0.3;
    const wave1 =
      Math.sin(progress * Math.PI * 3 + phase) *
      (baseAmplitude * 0.7 * amplitudeFactor);
    const wave2 =
      Math.cos(progress * Math.PI * 4 + phase) *
      (baseAmplitude * 0.3 * amplitudeFactor);
    const wave3 =
      Math.sin(progress * Math.PI * 2 + phase) *
      (baseAmplitude * 0.2 * amplitudeFactor);

    points.push({ x: baseX * position, y: baseY + wave1 + wave2 + wave3 });
  }

  const r = (value: number) => Math.round(value * 100) / 100;

  return points
    .map((point, i) => {
      if (i === 0) return `M ${r(point.x)} ${r(point.y)}`;
      const prev = points[i - 1];
      const tension = 0.4;
      const cp1x = prev.x + (point.x - prev.x) * tension;
      const cp2x = prev.x + (point.x - prev.x) * (1 - tension);
      return `C ${r(cp1x)} ${r(prev.y)}, ${r(cp2x)} ${r(point.y)}, ${r(point.x)} ${r(point.y)}`;
    })
    .join(' ');
}

function PathLayer({ paths }: { paths: PathData[] }) {
  return (
    <svg
      className="h-full w-full"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      viewBox="-2400 -800 4800 1600"
    >
      {paths.map((path) => (
        <path
          d={path.d}
          key={path.id}
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth={path.width}
          style={{ opacity: path.opacity }}
        />
      ))}
    </svg>
  );
}

interface BackgroundPathsProps {
  className?: string;
  position?: number;
}

export default memo(function BackgroundPaths({
  className,
  position = 1,
}: BackgroundPathsProps) {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  const primaryPaths: PathData[] = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => ({
        id: `primary-${i}`,
        d: generateAestheticPath(i, position, 'primary'),
        opacity: 0.1 + i * 0.02,
        width: 3 + i * 0.3,
      })),
    [position],
  );

  const secondaryPaths: PathData[] = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        id: `secondary-${i}`,
        d: generateAestheticPath(i, position, 'secondary'),
        opacity: 0.07 + i * 0.015,
        width: 2 + i * 0.25,
      })),
    [position],
  );

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: '10% 0px' },
    );
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      aria-hidden="true"
      ref={host}
      className={cn(
        'pointer-events-none absolute inset-0 overflow-clip',
        className,
      )}
    >
      <div className={cn('absolute inset-0', visible && 'path-drift-slow')}>
        <PathLayer paths={primaryPaths} />
      </div>

      <div className={cn('absolute inset-0', visible && 'path-drift-fast')}>
        <PathLayer paths={secondaryPaths} />
      </div>
    </div>
  );
});
