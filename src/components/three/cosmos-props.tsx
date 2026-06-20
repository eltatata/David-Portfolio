'use client';

import React, { useMemo } from 'react';
import { rng } from './geometry-utils';
import { Planet } from './planet';
import { BlackHole } from './black-hole';
import { Comet } from './comet';

interface CosmosPropsProps {
  /** how far in -z the station path extends (to spread props across it) */
  depth: number;
}

const PLANET_COLORS = [
  { color: '#1f7a5a', glow: '#5fd0ff' },
  { color: '#3a2d5a', glow: '#9b7bff' },
  { color: '#0f3a2a', glow: '#2bff88' },
  { color: '#2a3f4a', glow: '#7cf6ff' },
];

/**
 * Ambient deep-space scenery scattered far from the flight path: distant
 * planets, a remote black hole, and streaking comets. Purely decorative — fills
 * the cosmos so the journey never feels empty. Deterministic via seeded rng.
 */
export function CosmosProps({ depth }: CosmosPropsProps) {
  const planets = useMemo(() => {
    const random = rng(321);
    return Array.from({ length: 7 }).map((_, i) => {
      const palette = PLANET_COLORS[i % PLANET_COLORS.length];
      const side = i % 2 === 0 ? 1 : -1;
      return {
        key: i,
        position: [
          side * (22 + random() * 26),
          (random() - 0.5) * 34,
          -10 - random() * (depth + 60),
        ] as [number, number, number],
        scale: 2.5 + random() * 5,
        seed: 200 + i * 13,
        ring: random() > 0.55,
        spin: 0.04 + random() * 0.08,
        ...palette,
      };
    });
  }, [depth]);

  const comets = useMemo(
    () => [
      { seed: 11, color: '#7cf6ff' },
      { seed: 47, color: '#2bff88' },
      { seed: 83, color: '#bfffd8' },
    ],
    [],
  );

  return (
    <group>
      {planets.map((p) => (
        <Planet
          key={p.key}
          position={p.position}
          scale={p.scale}
          seed={p.seed}
          color={p.color}
          glowColor={p.glow}
          ring={p.ring}
          spin={p.spin}
        />
      ))}

      {/* a distant, looming black hole off to one side */}
      <BlackHole
        position={[-34, 16, -depth * 0.55 - 40]}
        scale={3.4}
        color="#9b7bff"
      />

      {comets.map((c) => (
        <Comet key={c.seed} seed={c.seed} color={c.color} />
      ))}
    </group>
  );
}
