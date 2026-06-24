'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';

interface SpaceshipProps {
  position?: [number, number, number];
  scale?: number;
  /** cockpit + engine glow tint */
  color?: string;
}

const HULL = '#cdd6e0';
const HULL_DARK = '#727c88';

/**
 * A small low-poly explorer ship — the man-made stand-in used once the planets
 * run out. A coned nose + cylindrical hull, swept wings, a tail fin, a glowing
 * cockpit and an engine bloom. Slowly turns and drifts via <Float>.
 */
export function Spaceship({
  position = [0, 0, 0],
  scale = 1,
  color = '#7cffc4',
}: SpaceshipProps) {
  const g = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (g.current) g.current.rotation.y += delta * 0.25;
  });

  return (
    <Float speed={1.2} rotationIntensity={0.25} floatIntensity={0.8}>
      <group ref={g} position={position} scale={scale} rotation={[0.12, 0, 0]}>
        {/* nose cone (points +z) */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.55]}>
          <coneGeometry args={[0.32, 0.9, 12]} />
          <meshStandardMaterial
            color={HULL}
            flatShading
            metalness={0.6}
            roughness={0.4}
          />
        </mesh>

        {/* hull */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.3]}>
          <cylinderGeometry args={[0.32, 0.28, 0.9, 12]} />
          <meshStandardMaterial
            color={HULL_DARK}
            flatShading
            metalness={0.6}
            roughness={0.45}
          />
        </mesh>

        {/* cockpit */}
        <mesh position={[0, 0.16, 0.25]}>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.6}
            transparent
            opacity={0.85}
            toneMapped={false}
          />
        </mesh>

        {/* swept wings */}
        {[-1, 1].map((s) => (
          <mesh
            key={s}
            position={[s * 0.5, 0, -0.25]}
            rotation={[0, 0, s * 0.32]}
          >
            <boxGeometry args={[0.75, 0.04, 0.55]} />
            <meshStandardMaterial
              color={HULL}
              flatShading
              metalness={0.5}
              roughness={0.5}
            />
          </mesh>
        ))}

        {/* tail fin */}
        <mesh position={[0, 0.26, -0.55]} rotation={[0.3, 0, 0]}>
          <boxGeometry args={[0.04, 0.42, 0.3]} />
          <meshStandardMaterial
            color={HULL}
            flatShading
            metalness={0.5}
            roughness={0.5}
          />
        </mesh>

        {/* engine bloom */}
        <mesh position={[0, 0, -0.82]}>
          <sphereGeometry args={[0.16, 12, 12]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
        <pointLight
          color={color}
          intensity={3}
          distance={6}
          position={[0, 0, -1]}
        />
      </group>
    </Float>
  );
}
