'use client';

import React, { useMemo } from 'react';
import { Stars, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

/** Builds a soft radial-gradient texture used for the nebula glow planes. */
function useGlowTexture(inner: string) {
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
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [inner]);
}

interface NebulaCloudProps {
  position: [number, number, number];
  scale: number;
  color: string;
}

function NebulaCloud({ position, scale, color }: NebulaCloudProps) {
  const tex = useGlowTexture(color);
  return (
    <sprite position={position} scale={[scale, scale, 1]}>
      <spriteMaterial
        map={tex}
        transparent
        opacity={0.5}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </sprite>
  );
}

interface StarfieldProps {
  isDark?: boolean;
}

/**
 * The green cosmos backdrop: distant white star points, additive green nebula
 * clouds, and floating green motes that drift through the scene.
 */
export function Starfield({ isDark = true }: StarfieldProps) {
  const clouds = useMemo(
    () => [
      {
        position: [-14, 6, -40] as [number, number, number],
        scale: 34,
        color: 'rgba(43,255,136,0.55)',
      },
      {
        position: [18, -8, -55] as [number, number, number],
        scale: 42,
        color: 'rgba(20,150,90,0.5)',
      },
      {
        position: [0, 10, -70] as [number, number, number],
        scale: 50,
        color: 'rgba(60,200,255,0.18)',
      },
      {
        position: [-28, -14, -110] as [number, number, number],
        scale: 60,
        color: 'rgba(155,123,255,0.22)',
      },
      {
        position: [30, 18, -150] as [number, number, number],
        scale: 70,
        color: 'rgba(43,255,136,0.3)',
      },
    ],
    [],
  );

  return (
    <group>
      <Stars
        radius={140}
        depth={90}
        count={isDark ? 6000 : 2500}
        factor={4}
        saturation={0}
        fade
        speed={0.6}
      />
      {clouds.map((c, i) => (
        <NebulaCloud key={i} {...c} />
      ))}
      <Sparkles
        count={120}
        scale={[60, 30, 120]}
        position={[0, 0, -50]}
        size={3}
        speed={0.3}
        opacity={isDark ? 0.7 : 0.4}
        color="#2bff88"
      />
    </group>
  );
}
