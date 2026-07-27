'use client';

import { motion } from 'motion/react';
import React, { memo, useMemo } from 'react';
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

  // Coordinates are rounded before they reach the path string. Full float
  // precision serialises differently between the Node render and the browser
  // render, which React reports as a hydration mismatch on every path; two
  // decimals is far below one device pixel at this viewBox scale.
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

interface BackgroundPathsProps {
  className?: string;
  position?: number;
}

/**
 * Ambient path field. Sits behind content as a decorative layer, so it is
 * hidden from assistive technology and pinned to `pointer-events: none`.
 */
export default memo(function BackgroundPaths({
  className,
  position = 1,
}: BackgroundPathsProps) {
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

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 overflow-clip',
        className,
      )}
    >
      <svg
        className="h-full w-full"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        viewBox="-2400 -800 4800 1600"
      >
        <g>
          {primaryPaths.map((path, i) => (
            <motion.path
              animate={{ y: [0, -18, 0] }}
              d={path.d}
              key={path.id}
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth={path.width}
              style={{ opacity: path.opacity }}
              transition={{
                duration: 14 + i,
                repeat: Number.POSITIVE_INFINITY,
                ease: 'easeInOut',
                repeatType: 'reverse',
              }}
            />
          ))}
        </g>

        <g>
          {secondaryPaths.map((path, i) => (
            <motion.path
              animate={{ y: [0, -10, 0] }}
              d={path.d}
              key={path.id}
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth={path.width}
              style={{ opacity: path.opacity }}
              transition={{
                duration: 11 + i,
                repeat: Number.POSITIVE_INFINITY,
                ease: 'easeInOut',
                repeatType: 'reverse',
              }}
            />
          ))}
        </g>
      </svg>
    </div>
  );
});
