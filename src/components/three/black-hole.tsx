'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface BlackHoleProps {
  position?: [number, number, number];
  scale?: number;
  /** glow / accretion tint */
  color?: string;
}

/** Soft radial-gradient texture for the lensing halo. */
function useGlowTexture(color: string) {
  return useMemo(() => {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(
        size / 2,
        size / 2,
        size * 0.18,
        size / 2,
        size / 2,
        size / 2,
      );
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.55, color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [color]);
}

/**
 * A black hole: a pitch-black event horizon ringed by a glowing, tilted
 * accretion disk that slowly spins, a bright photon ring, and a faint lensing
 * halo. Built from primitives — no shaders or external assets.
 */
export function BlackHole({
  position = [0, 0, 0],
  scale = 1,
  color = '#9b7bff',
}: BlackHoleProps) {
  const disk = useRef<THREE.Mesh>(null);
  const halo = useGlowTexture(color);

  useFrame((_, delta) => {
    if (disk.current) disk.current.rotation.z += delta * 0.35;
  });

  return (
    <group position={position} scale={scale} rotation={[0.5, 0, 0.15]}>
      {/* lensing halo (faces camera) */}
      <sprite scale={[6.5, 6.5, 1]} rotation={[-0.5, 0, -0.15]}>
        <spriteMaterial
          map={halo}
          transparent
          opacity={0.4}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </sprite>

      {/* event horizon */}
      <mesh>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial color="#000000" toneMapped={false} />
      </mesh>

      {/* photon ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.12, 0.04, 12, 64]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>

      {/* accretion disk */}
      <mesh ref={disk} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.3, 3.1, 96, 1]} />
        <meshBasicMaterial
          color={color}
          side={THREE.DoubleSide}
          transparent
          opacity={0.55}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      <pointLight color={color} intensity={8} distance={16} />
    </group>
  );
}
