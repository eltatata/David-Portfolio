'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { jitterGeometry } from './geometry-utils';

interface SunProps {
  position?: [number, number, number];
  scale?: number;
  /** incandescent core color */
  color?: string;
  /** corona / glow tint */
  glowColor?: string;
}

/** Soft radial-gradient texture for the camera-facing corona halo. */
function useCoronaTexture(inner: string, outer: string) {
  return useMemo(() => {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(
        size / 2,
        size / 2,
        0,
        size / 2,
        size / 2,
        size / 2,
      );
      grad.addColorStop(0, inner);
      grad.addColorStop(0.4, outer);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [inner, outer]);
}

/**
 * The Sun — the hero centerpiece for the "about me" origin. A faceted,
 * self-illuminated core inside an additive corona shell and a big camera-facing
 * glow halo, gently rotating and pulsing. A strong point light spills warm
 * color onto nearby bodies. Built from primitives so it stays low-poly and
 * cohesive with the rest of the scene; bloom does the rest.
 */
export function Sun({
  position = [0, 0, 0],
  scale = 1,
  color = '#ffcf5c',
  glowColor = '#ff9d2e',
}: SunProps) {
  const core = useRef<THREE.Mesh>(null);
  const corona = useRef<THREE.Mesh>(null);
  const halo = useCoronaTexture(
    'rgba(255,214,128,0.95)',
    'rgba(255,150,40,0.55)',
  );

  const geo = useMemo(
    () => jitterGeometry(new THREE.IcosahedronGeometry(1, 4), 0.03, 9),
    [],
  );

  useFrame((state, delta) => {
    if (core.current) core.current.rotation.y += delta * 0.05;
    if (corona.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.1) * 0.025;
      corona.current.scale.setScalar(1.16 * pulse);
    }
  });

  return (
    <group position={position} scale={scale}>
      {/* camera-facing glow halo */}
      <sprite scale={[6.2, 6.2, 1]}>
        <spriteMaterial
          map={halo}
          transparent
          opacity={0.5}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </sprite>

      {/* incandescent core */}
      <mesh ref={core} geometry={geo}>
        <meshStandardMaterial
          color={color}
          emissive={glowColor}
          emissiveIntensity={1.4}
          flatShading
          roughness={1}
          metalness={0}
          toneMapped={false}
        />
      </mesh>

      {/* corona shell */}
      <mesh ref={corona} scale={1.16}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial
          color={glowColor}
          transparent
          opacity={0.16}
          side={THREE.BackSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      <pointLight color={glowColor} intensity={12} distance={45} />
    </group>
  );
}
