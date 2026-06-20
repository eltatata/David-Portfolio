'use client';

import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { jitterGeometry, rng } from './geometry-utils';

interface AsteroidProps {
  position?: [number, number, number];
  scale?: number;
  seed?: number;
  glowColor?: string;
  onActivate?: () => void;
}

/**
 * A low-poly rock representing a project. Tumbles slowly, brightens on hover,
 * and calls `onActivate` when clicked (used to focus its overlay card).
 */
export function Asteroid({
  position = [0, 0, 0],
  scale = 1,
  seed = 1,
  glowColor = '#2bff88',
  onActivate,
}: AsteroidProps) {
  const mesh = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const geometry = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 1);
    return jitterGeometry(g, 0.22, seed);
  }, [seed]);

  const spin = useMemo(() => {
    const random = rng(seed + 7);
    return {
      x: (random() - 0.5) * 0.3,
      y: 0.15 + random() * 0.25,
      z: (random() - 0.5) * 0.2,
    };
  }, [seed]);

  useFrame((_, delta) => {
    if (!mesh.current) return;
    mesh.current.rotation.x += delta * spin.x;
    mesh.current.rotation.y += delta * spin.y;
    mesh.current.rotation.z += delta * spin.z;
    const target = hovered ? scale * 1.18 : scale;
    const s = mesh.current.scale.x + (target - mesh.current.scale.x) * 0.15;
    mesh.current.scale.setScalar(s);
  });

  return (
    <mesh
      ref={mesh}
      geometry={geometry}
      position={position}
      scale={scale}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = '';
      }}
      onClick={(e) => {
        e.stopPropagation();
        onActivate?.();
      }}
    >
      <meshStandardMaterial
        color="#3a3326"
        flatShading
        roughness={1}
        metalness={0.05}
        emissive={glowColor}
        emissiveIntensity={hovered ? 0.6 : 0.18}
      />
    </mesh>
  );
}
