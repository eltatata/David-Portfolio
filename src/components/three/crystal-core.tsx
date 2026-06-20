'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { scrollState } from '@/lib/scroll/scroll-store';

interface CrystalCoreProps {
  position?: [number, number, number];
  color?: string;
}

/**
 * The hero centerpiece "❖": a faceted low-poly crystal that slowly spins, with
 * a wireframe shell and an inner glow. Reacts subtly to pointer + scroll.
 */
export function CrystalCore({
  position = [0, 0, 0],
  color = '#2bff88',
}: CrystalCoreProps) {
  const group = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (core.current) {
      core.current.rotation.y += delta * 0.35;
      core.current.rotation.x += delta * 0.12;
    }
    if (group.current) {
      // gentle parallax toward the pointer
      const tx = scrollState.pointer.x * 0.4;
      const ty = scrollState.pointer.y * 0.3;
      group.current.position.x += (position[0] + tx - group.current.position.x) * 0.05;
      group.current.position.y += (position[1] + ty - group.current.position.y) * 0.05;
    }
  });

  return (
    <Float speed={1.4} rotationIntensity={0.4} floatIntensity={1.1}>
      <group ref={group} position={position}>
        <mesh ref={core}>
          <icosahedronGeometry args={[1.25, 0]} />
          <meshStandardMaterial
            color={color}
            flatShading
            roughness={0.25}
            metalness={0.4}
            emissive={color}
            emissiveIntensity={0.55}
          />
        </mesh>
        {/* wireframe shell */}
        <mesh scale={1.45}>
          <icosahedronGeometry args={[1.25, 1]} />
          <meshBasicMaterial
            color={color}
            wireframe
            transparent
            opacity={0.25}
            toneMapped={false}
          />
        </mesh>
        {/* inner light */}
        <pointLight color={color} intensity={6} distance={9} />
      </group>
    </Float>
  );
}
