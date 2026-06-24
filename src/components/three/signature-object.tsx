'use client';

import React from 'react';
import { Sun } from './sun';
import { Spaceship } from './spaceship';
import { Asteroid } from './asteroid';
import { OrbitalStructure } from './orbital-structure';
import { Planet, type RingConfig } from './planet';
import { BlackHole } from './black-hole';
import type { CelestialBody, StationDef } from './stations';

/**
 * Renders the celestial body for a station, offset to the side of the flight
 * path so the camera glides *past* it (never straight through). Each body is
 * tuned to read as itself — size, color, atmosphere, rings and moons — while
 * staying within the scene's faceted low-poly language.
 */

interface PlanetSpec {
  scale: number;
  color: string;
  glow: string;
  spin: number;
  ring?: RingConfig;
  moon?: boolean;
}

/** Per-planet look. Real-world-ish tints + relative sizes for recognizability. */
const PLANET_SPEC: Partial<Record<CelestialBody, PlanetSpec>> = {
  mercury: { scale: 1.25, color: '#8c8279', glow: '#b9a89a', spin: 0.18 },
  venus: { scale: 1.7, color: '#d8b66a', glow: '#f2d594', spin: 0.05 },
  earth: {
    scale: 1.8,
    color: '#2f6fc0',
    glow: '#6fb7ff',
    spin: 0.2,
    moon: true,
  },
  mars: { scale: 1.45, color: '#b5432a', glow: '#e2683c', spin: 0.18 },
  jupiter: { scale: 2.7, color: '#c39a63', glow: '#e6bd84', spin: 0.26 },
  saturn: {
    scale: 2.1,
    color: '#d9c074',
    glow: '#efe0a0',
    spin: 0.24,
    ring: {
      inner: 1.5,
      outer: 2.7,
      color: '#e8d49a',
      opacity: 0.6,
      rotation: [Math.PI / 2.3, 0.25, 0],
    },
  },
  uranus: {
    scale: 1.85,
    color: '#7fcbd0',
    glow: '#aef0ee',
    spin: 0.16,
    ring: {
      inner: 1.4,
      outer: 1.95,
      color: '#bfeef0',
      opacity: 0.35,
      rotation: [0.2, 0, Math.PI / 2.2],
    },
  },
  neptune: { scale: 1.85, color: '#2f50c0', glow: '#6a86ff', spin: 0.17 },
  pluto: { scale: 1.05, color: '#bca78d', glow: '#e0d3bf', spin: 0.12 },
};

/** Approximate radius per non-planet body, used to push it off the flight path. */
const BODY_RADIUS: Partial<Record<CelestialBody, number>> = {
  sun: 3.4,
  satellite: 1.6,
  asteroid: 1.6,
  ship: 1.2,
  'black-hole': 1.8,
};

export function SignatureObject({ station }: { station: StationDef }) {
  const { x, y, z, body, accent, dataIndex } = station;
  const spec = PLANET_SPEC[body];

  // Push the body off the path proportionally to its size, so the camera glides
  // past it rather than clipping through it.
  const radius = spec ? spec.scale : (BODY_RADIUS[body] ?? 1.4);
  const push = 3 + radius;
  const ox = x + (x >= 0 ? push : -push);
  const oy = y + 1.2;
  const pos: [number, number, number] = [ox, oy, z];
  const seed = 10 + dataIndex * 7;

  if (spec) {
    return (
      <Planet
        position={pos}
        scale={spec.scale}
        seed={seed}
        color={spec.color}
        glowColor={spec.glow}
        spin={spec.spin}
        ringConfig={spec.ring}
        moon={spec.moon}
      />
    );
  }

  switch (body) {
    case 'sun':
      return <Sun position={pos} scale={3.4} />;

    case 'satellite':
      return (
        <OrbitalStructure
          kind="satellite"
          position={pos}
          scale={1.4}
          seed={seed}
          color={accent}
        />
      );

    case 'asteroid':
      return (
        <>
          <Asteroid position={pos} scale={1.4} seed={seed} glowColor={accent} />
          <Asteroid
            position={[ox + 2.4, oy - 1.5, z + 1.2]}
            scale={0.7}
            seed={seed + 3}
            glowColor={accent}
          />
          <Asteroid
            position={[ox - 2, oy + 1.6, z - 1.4]}
            scale={0.5}
            seed={seed + 5}
            glowColor={accent}
          />
          <Asteroid
            position={[ox + 0.6, oy + 2, z - 0.6]}
            scale={0.35}
            seed={seed + 8}
            glowColor={accent}
          />
        </>
      );

    case 'ship':
      return <Spaceship position={pos} scale={1.2} color={accent} />;

    case 'black-hole':
      return <BlackHole position={pos} scale={1.6} color={accent} />;

    default:
      return null;
  }
}
