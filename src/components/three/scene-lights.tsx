'use client';

import React from 'react';

interface SceneLightsProps {
  isDark?: boolean;
}

/** Lighting tuned for flat-shaded low-poly: soft ambient + key + green rim. */
export function SceneLights({ isDark = true }: SceneLightsProps) {
  return (
    <>
      <ambientLight intensity={isDark ? 0.35 : 0.7} />
      <hemisphereLight
        intensity={isDark ? 0.4 : 0.6}
        color="#bfffd8"
        groundColor="#0a1f12"
      />
      <directionalLight
        position={[6, 10, 6]}
        intensity={isDark ? 1.1 : 1.4}
        color="#ffffff"
      />
      <pointLight
        position={[-8, -4, -10]}
        intensity={isDark ? 30 : 15}
        distance={40}
        color="#2bff88"
      />
    </>
  );
}
