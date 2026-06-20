'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Trail } from '@react-three/drei';
import * as THREE from 'three';
import { rng } from './geometry-utils';

interface CometProps {
  seed?: number;
  color?: string;
}

/**
 * A glowing comet that streaks across the scene on a long diagonal path and
 * wraps around, leaving a fading trail (drei <Trail>). Deterministic per seed.
 */
export function Comet({ seed = 1, color = '#7cf6ff' }: CometProps) {
  const ref = useRef<THREE.Mesh>(null);
  const random = rng(seed);

  // A long path: start point, direction, length and speed.
  const start = new THREE.Vector3(
    -40 + random() * 20,
    20 - random() * 40,
    -30 - random() * 90,
  );
  const dir = new THREE.Vector3(
    0.6 + random() * 0.5,
    -0.2 - random() * 0.3,
    0.1 - random() * 0.2,
  ).normalize();
  const length = 90 + random() * 60;
  const speed = 0.04 + random() * 0.05;
  const offset = random();

  useFrame((state) => {
    if (!ref.current) return;
    const t = ((state.clock.elapsedTime * speed + offset) % 1) * length;
    ref.current.position.copy(start).addScaledVector(dir, t);
  });

  return (
    <Trail
      width={2.2}
      length={6}
      color={new THREE.Color(color)}
      attenuation={(w) => w * w}
    >
      <mesh ref={ref}>
        <sphereGeometry args={[0.16, 10, 10]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
    </Trail>
  );
}
