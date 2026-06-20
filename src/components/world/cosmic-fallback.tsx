'use client';

import React from 'react';

/**
 * Lightweight, WebGL-free backdrop used on phones / low-power devices and when
 * the user prefers reduced motion. Pure CSS: a deep green cosmic gradient with
 * a static starfield. No animation loops, no Canvas.
 */
export function CosmicFallback() {
  return (
    <div className="cosmic-fallback" aria-hidden="true">
      <div className="cosmic-fallback__stars" />
      <div className="cosmic-fallback__glow cosmic-fallback__glow--a" />
      <div className="cosmic-fallback__glow cosmic-fallback__glow--b" />
    </div>
  );
}
