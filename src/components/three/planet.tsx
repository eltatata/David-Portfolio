'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { jitterGeometry } from './geometry-utils';

/** Detailed ring spec for planets like Saturn (bold) or Uranus (faint, vertical). */
export interface RingConfig {
  inner?: number;
  outer?: number;
  color?: string;
  opacity?: number;
  rotation?: [number, number, number];
}

interface PlanetProps {
  position?: [number, number, number];
  scale?: number;
  seed?: number;
  /** base planet color */
  color?: string;
  /** emissive rim / atmosphere tint */
  glowColor?: string;
  /** draw a default tilted Saturn-style ring */
  ring?: boolean;
  /** draw a fully-described ring (implies a ring is present) */
  ringConfig?: RingConfig;
  /** orbit a small grey moon around the planet */
  moon?: boolean;
  /** axial spin speed */
  spin?: number;
}

/**
 * A faceted low-poly planet with a glowing atmosphere shell, an optional tilted
 * ring and an optional orbiting moon. Slowly rotates on its axis. Colors are
 * driven entirely by props so each solar-system body reads as itself.
 */
export function Planet({
  position = [0, 0, 0],
  scale = 1,
  seed = 1,
  color = '#1f7a5a',
  glowColor = '#5fd0ff',
  ring = false,
  ringConfig,
  moon = false,
  spin = 0.12,
}: PlanetProps) {
  const body = useRef<THREE.Mesh>(null);
  const moonOrbit = useRef<THREE.Group>(null);

  const geo = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 3);
    return jitterGeometry(g, 0.04, seed);
  }, [seed]);

  useFrame((_, delta) => {
    if (body.current) body.current.rotation.y += delta * spin;
    if (moonOrbit.current) moonOrbit.current.rotation.y += delta * 0.6;
  });

  const hasRing = ring || !!ringConfig;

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

        {hasRing && (
          <mesh rotation={ringConfig?.rotation ?? [Math.PI / 2.4, 0.3, 0]}>
            <ringGeometry
              args={[ringConfig?.inner ?? 1.5, ringConfig?.outer ?? 2.3, 96, 1]}
            />
            <meshBasicMaterial
              color={ringConfig?.color ?? glowColor}
              side={THREE.DoubleSide}
              transparent
              opacity={ringConfig?.opacity ?? 0.4}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              toneMapped={false}
            />
          </mesh>
        )}

        {moon && (
          <group ref={moonOrbit} rotation={[0.3, 0, 0]}>
            <mesh position={[1.9, 0, 0]} scale={0.26}>
              <icosahedronGeometry args={[1, 1]} />
              <meshStandardMaterial
                color="#b9b4ad"
                flatShading
                roughness={1}
                metalness={0.05}
              />
            </mesh>
          </group>
        )}
      </group>
    </Float>
  );
}
