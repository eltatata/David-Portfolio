'use client';

import React from 'react';
import { SceneLights } from './scene-lights';
import { Starfield } from './starfield';
import { CameraRig } from './camera-rig';
import { SignatureObject } from './signature-object';
import { CosmosProps } from './cosmos-props';
import type { StationDef } from './stations';

interface WorldProps {
  stations: StationDef[];
  isDark: boolean;
}

/**
 * The 3D world: lighting, the deep-space backdrop, ambient scenery, and one
 * distinctive object per station scattered along the flight path. Content no
 * longer lives in here — it is surfaced by the screen-space holographic HUD.
 */
export function World({ stations, isDark }: WorldProps) {
  const depth =
    stations.length > 0 ? Math.abs(stations[stations.length - 1].z) : 100;

  return (
    <>
      <CameraRig stations={stations} />
      <SceneLights isDark={isDark} />
      <Starfield isDark={isDark} />
      <CosmosProps depth={depth} />

      {stations.map((station) => (
        <SignatureObject key={station.id} station={station} />
      ))}
    </>
  );
}
