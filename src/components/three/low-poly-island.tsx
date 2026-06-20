'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { jitterGeometry, rng } from './geometry-utils';

interface LowPolyIslandProps {
  position?: [number, number, number];
  scale?: number;
  /** grass / top color */
  topColor?: string;
  /** rock / underside color */
  rockColor?: string;
  seed?: number;
  /** subtle emissive rim that ties the island to the green cosmos */
  glowColor?: string;
}

/**
 * A procedural floating low-poly island: a faceted grass disc on top and a
 * jagged rock cone hanging below, with a few orbiting debris rocks. No external
 * GLTF asset required — everything is generated from primitives + vertex jitter.
 */
export function LowPolyIsland({
  position = [0, 0, 0],
  scale = 1,
  topColor = '#1f7a3d',
  rockColor = '#2c2417',
  seed = 1,
  glowColor = '#2bff88',
}: LowPolyIslandProps) {
  const groupRef = useRef<THREE.Group>(null);

  const topGeo = useMemo(() => {
    const g = new THREE.CylinderGeometry(1.15, 0.95, 0.45, 8, 1);
    return jitterGeometry(g, 0.06, seed);
  }, [seed]);

  const rockGeo = useMemo(() => {
    const g = new THREE.ConeGeometry(0.95, 1.7, 7, 3);
    g.translate(0, -1.05, 0);
    return jitterGeometry(g, 0.14, seed + 11);
  }, [seed]);

  const debris = useMemo(() => {
    const random = rng(seed + 99);
    return Array.from({ length: 4 }).map((_, i) => {
      const angle = random() * Math.PI * 2;
      const radius = 1.6 + random() * 0.9;
      return {
        key: i,
        position: [
          Math.cos(angle) * radius,
          -0.4 + random() * 1.2,
          Math.sin(angle) * radius,
        ] as [number, number, number],
        scale: 0.12 + random() * 0.18,
        speed: 0.2 + random() * 0.4,
      };
    });
  }, [seed]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    // slow self-rotation for life
    groupRef.current.rotation.y += delta * 0.05;
  });

  return (
    <Float speed={1.1} rotationIntensity={0.15} floatIntensity={0.6}>
      <group ref={groupRef} position={position} scale={scale}>
        <mesh geometry={topGeo} castShadow receiveShadow>
          <meshStandardMaterial
            color={topColor}
            flatShading
            roughness={0.85}
            metalness={0.05}
            emissive={glowColor}
            emissiveIntensity={0.08}
          />
        </mesh>
        <mesh geometry={rockGeo}>
          <meshStandardMaterial
            color={rockColor}
            flatShading
            roughness={1}
            metalness={0}
          />
        </mesh>

        {/* glowing rim ring just under the grass */}
        <mesh position={[0, 0.16, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.16, 0.02, 6, 24]} />
          <meshBasicMaterial color={glowColor} toneMapped={false} />
        </mesh>

        {debris.map((d) => (
          <mesh key={d.key} position={d.position} scale={d.scale}>
            <icosahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color={rockColor}
              flatShading
              roughness={1}
              emissive={glowColor}
              emissiveIntensity={0.15}
            />
          </mesh>
        ))}
      </group>
    </Float>
  );
}
