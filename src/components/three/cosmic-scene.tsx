'use client';

import React from 'react';
import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr, Preload } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { World } from './world';
import type { StationDef } from './stations';

interface CosmicSceneProps {
  stations: StationDef[];
  isDark?: boolean;
  enableBloom?: boolean;
}

export default function CosmicScene({
  stations,
  isDark = true,
  enableBloom = true,
}: CosmicSceneProps) {
  const fogColor = isDark ? '#03110a' : '#0a2418';

  return (
    <Canvas
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.6, 9], fov: 55, near: 0.1, far: 300 }}
      onCreated={({ scene }) => {
        scene.fog = new THREE.Fog(fogColor, 22, 120);
      }}
    >
      <World stations={stations} isDark={isDark} />

      <AdaptiveDpr pixelated />
      <Preload all />

      {enableBloom && (
        <EffectComposer>
          <Bloom
            intensity={0.85}
            luminanceThreshold={0.3}
            luminanceSmoothing={0.4}
            mipmapBlur
          />
          <Vignette eskil={false} offset={0.2} darkness={0.7} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
