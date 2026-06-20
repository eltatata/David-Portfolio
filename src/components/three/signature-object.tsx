'use client';

import React from 'react';
import { CrystalCore } from './crystal-core';
import { SkillShards } from './skill-shards';
import { Asteroid } from './asteroid';
import { LowPolyIsland } from './low-poly-island';
import { OrbitalStructure } from './orbital-structure';
import { Planet } from './planet';
import { BlackHole } from './black-hole';
import type { StationDef } from './stations';

/**
 * Renders the distinctive object for a station, offset to the side of the
 * flight path so the camera glides *past* it (never straight through). Every
 * `signature` maps to its own piece of scenery so no two stations look alike.
 */
export function SignatureObject({ station }: { station: StationDef }) {
  const { x, y, z, signature, accent, dataIndex } = station;

  // Push the object off the path: further out horizontally + a little up, so
  // the camera glides past it rather than clipping through it.
  const ox = x + (x >= 0 ? 4.4 : -4.4);
  const oy = y + 1.5;
  const pos: [number, number, number] = [ox, oy, z];
  const seed = 10 + dataIndex * 7;

  switch (signature) {
    case 'crystal':
      return (
        <>
          <CrystalCore position={pos} color={accent} />
          <SkillShards position={pos} count={8} />
        </>
      );

    case 'ring-station':
    case 'satellite':
    case 'monolith':
      return (
        <OrbitalStructure
          kind={signature}
          position={pos}
          scale={1.4}
          seed={seed}
          color={accent}
        />
      );

    case 'ringed-planet':
      return (
        <Planet
          position={pos}
          scale={1.9}
          seed={seed}
          color="#1f7a5a"
          glowColor={accent}
          ring
        />
      );

    case 'planet':
      return (
        <Planet
          position={pos}
          scale={2}
          seed={seed}
          color="#2a3f4a"
          glowColor={accent}
        />
      );

    case 'asteroid-cluster':
      return (
        <>
          <Asteroid position={pos} scale={1.3} seed={seed} glowColor={accent} />
          <Asteroid
            position={[ox + 2.2, oy - 1.4, z + 1]}
            scale={0.6}
            seed={seed + 3}
            glowColor={accent}
          />
          <Asteroid
            position={[ox - 1.8, oy + 1.6, z - 1.5]}
            scale={0.4}
            seed={seed + 5}
            glowColor={accent}
          />
          <LowPolyIsland
            position={[ox, oy - 3, z]}
            scale={1}
            seed={seed}
            topColor="#23b07c"
          />
        </>
      );

    case 'black-hole':
      return <BlackHole position={pos} scale={1.6} color={accent} />;

    default:
      return null;
  }
}
