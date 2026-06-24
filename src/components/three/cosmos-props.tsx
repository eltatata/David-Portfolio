'use client';

import React, { useMemo } from 'react';
import { rng } from './geometry-utils';
import { Asteroid } from './asteroid';
import { Comet } from './comet';
import { Spaceship } from './spaceship';
import { OrbitalStructure } from './orbital-structure';

interface CosmosPropsProps {
  /** how far in -z the station path extends (to spread props across it) */
  depth: number;
}

const ROCK_TINTS = ['#c9b486', '#8fb0c0', '#a89478', '#9fb89a'];

/**
 * Ambient deep-space scenery scattered far from the flight path. The only
 * *planets* in the world are the meaningful solar-system bodies tied to each
 * station — so the background is filled instead with non-planet space elements:
 * drifting asteroid fields, the occasional distant ship / satellite, and
 * streaking comets. Purely decorative and deterministic via seeded rng.
 */
export function CosmosProps({ depth }: CosmosPropsProps) {
  const asteroids = useMemo(() => {
    const random = rng(321);
    return Array.from({ length: 16 }).map((_, i) => {
      const side = i % 2 === 0 ? 1 : -1;
      return {
        key: i,
        position: [
          side * (20 + random() * 30),
          (random() - 0.5) * 38,
          -8 - random() * (depth + 70),
        ] as [number, number, number],
        scale: 0.5 + random() * 1.7,
        seed: 200 + i * 13,
        color: ROCK_TINTS[i % ROCK_TINTS.length],
      };
    });
  }, [depth]);

  const craft = useMemo(() => {
    const random = rng(99);
    return Array.from({ length: 9 }).map((_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      return {
        key: i,
        kind: i % 2 === 0 ? ('ship' as const) : ('satellite' as const),
        position: [
          side * (22 + random() * 24),
          (random() - 0.5) * 30,
          -24 - random() * (depth + 50),
        ] as [number, number, number],
        scale: 0.9 + random() * 0.9,
        color: i % 2 === 0 ? '#7cffc4' : '#7cf6ff',
      };
    });
  }, [depth]);

  const comets = useMemo(() => {
    const palette = ['#7cf6ff', '#2bff88', '#bfffd8', '#9fdcff', '#7cffc4'];
    return Array.from({ length: 11 }).map((_, i) => ({
      seed: 11 + i * 36,
      color: palette[i % palette.length],
    }));
  }, []);

  return (
    <group>
      {asteroids.map((a) => (
        <Asteroid
          key={a.key}
          position={a.position}
          scale={a.scale}
          seed={a.seed}
          glowColor={a.color}
        />
      ))}

      {craft.map((c) =>
        c.kind === 'ship' ? (
          <Spaceship
            key={c.key}
            position={c.position}
            scale={c.scale}
            color={c.color}
          />
        ) : (
          <OrbitalStructure
            key={c.key}
            kind="satellite"
            position={c.position}
            scale={c.scale}
            seed={c.key + 5}
            color={c.color}
          />
        ),
      )}

      {comets.map((c) => (
        <Comet key={c.seed} seed={c.seed} color={c.color} />
      ))}
    </group>
  );
}
