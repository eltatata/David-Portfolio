'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { jitterGeometry } from './geometry-utils';

interface PlanetProps {
  position?: [number, number, number];
  scale?: number;
  seed?: number;
  /** base planet color */
  color?: string;
  /** emissive rim / atmosphere tint */
  glowColor?: string;
  /** draw a tilted Saturn-style ring */
  ring?: boolean;
  /** axial spin speed */
  spin?: number;
}

/**
 * A faceted low-poly planet with a glowing atmosphere shell and an optional
 * tilted ring. Slowly rotates on its axis. Stays in the green-cosmos palette.
 */
export function Planet({
  position = [0, 0, 0],
  scale = 1,
  seed = 1,
  color = '#1f7a5a',
  glowColor = '#5fd0ff',
  ring = false,
  spin = 0.12,
}: PlanetProps) {
  const body = useRef<THREE.Mesh>(null);

  const geo = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 3);
    return jitterGeometry(g, 0.04, seed);
  }, [seed]);

  useFrame((_, delta) => {
    if (body.current) body.current.rotation.y += delta * spin;
  });

  return (
    <Float speed={0.8} rotationIntensity={0.1} floatIntensity={0.5}>
      <group position={position} scale={scale}>
        <mesh ref={body} geometry={geo} castShadow>
          <meshStandardMaterial
            color={color}
            flatShading
            roughness={0.9}
            metalness={0.05}
            emissive={glowColor}
            emissiveIntensity={0.06}
          />
        </mesh>

        {/* atmosphere shell */}
        <mesh scale={1.12}>
          <sphereGeometry args={[1, 24, 24]} />
          <meshBasicMaterial
            color={glowColor}
            transparent
            opacity={0.12}
            side={THREE.BackSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </mesh>

        {ring && (
          <mesh rotation={[Math.PI / 2.4, 0.3, 0]}>
            <ringGeometry args={[1.5, 2.3, 80, 1]} />
            <meshBasicMaterial
              color={glowColor}
              side={THREE.DoubleSide}
              transparent
              opacity={0.4}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              toneMapped={false}
            />
          </mesh>
        )}
      </group>
    </Float>
  );
}
