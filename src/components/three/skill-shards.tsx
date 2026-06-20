'use client';

import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { rng } from './geometry-utils';

interface ShardProps {
  radius: number;
  speed: number;
  phase: number;
  y: number;
  size: number;
  color: string;
}

function Shard({ radius, speed, phase, y, size, color }: ShardProps) {
  const ref = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime * speed + phase;
    ref.current.position.set(Math.cos(t) * radius, y + Math.sin(t * 1.4) * 0.3, Math.sin(t) * radius);
    ref.current.rotation.x += 0.01;
    ref.current.rotation.y += 0.014;
    const target = hovered ? size * 1.6 : size;
    const s = ref.current.scale.x + (target - ref.current.scale.x) * 0.2;
    ref.current.scale.setScalar(s);
  });

  return (
    <mesh
      ref={ref}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = '';
      }}
    >
      <octahedronGeometry args={[1, 0]} />
      <meshStandardMaterial
        color={color}
        flatShading
        emissive={color}
        emissiveIntensity={hovered ? 1.4 : 0.4}
        roughness={0.3}
        metalness={0.3}
        toneMapped={false}
      />
    </mesh>
  );
}

interface SkillShardsProps {
  position?: [number, number, number];
  count?: number;
}

/**
 * Mini-interaction for the hero: a cluster of skill "shards" orbiting the
 * crystal core. Hover lights each one up — a playful nod to "collecting" the
 * tech stack without changing any portfolio content.
 */
export function SkillShards({ position = [0, 0, 0], count = 9 }: SkillShardsProps) {
  const shards = useMemo(() => {
    const random = rng(2024);
    return Array.from({ length: count }).map((_, i) => ({
      id: i,
      radius: 2.6 + random() * 1.8,
      speed: 0.12 + random() * 0.22,
      phase: random() * Math.PI * 2,
      y: (random() - 0.5) * 2.4,
      size: 0.12 + random() * 0.12,
      color: random() > 0.7 ? '#7cf6ff' : '#2bff88',
    }));
  }, [count]);

  return (
    <group position={position}>
      {shards.map(({ id, ...s }) => (
        <Shard key={id} {...s} />
      ))}
    </group>
  );
}
