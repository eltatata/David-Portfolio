'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { rng } from './geometry-utils';

export type OrbitalKind = 'ring-station' | 'satellite' | 'monolith';

interface OrbitalStructureProps {
  kind: OrbitalKind;
  position?: [number, number, number];
  scale?: number;
  seed?: number;
  color?: string;
}

const HULL = '#4a5560';
const PANEL = '#10261d';

/** A slowly rotating ring habitat: torus + spokes + docking modules. */
function RingStation({ color }: { color: string }) {
  const g = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (g.current) g.current.rotation.z += delta * 0.25;
  });
  return (
    <group ref={g} rotation={[Math.PI / 2.6, 0, 0]}>
      <mesh>
        <torusGeometry args={[1.5, 0.16, 12, 48]} />
        <meshStandardMaterial color={HULL} metalness={0.7} roughness={0.4} />
      </mesh>
      {/* inner glow ring */}
      <mesh>
        <torusGeometry args={[1.5, 0.04, 8, 48]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      {/* spokes + hub */}
      {Array.from({ length: 4 }).map((_, i) => (
        <mesh key={i} rotation={[0, 0, (i * Math.PI) / 2]}>
          <boxGeometry args={[1.5, 0.06, 0.06]} />
          <meshStandardMaterial color={HULL} metalness={0.6} roughness={0.5} />
        </mesh>
      ))}
      <mesh>
        <icosahedronGeometry args={[0.32, 0]} />
        <meshStandardMaterial
          color={HULL}
          flatShading
          metalness={0.6}
          roughness={0.4}
          emissive={color}
          emissiveIntensity={0.25}
        />
      </mesh>
      {/* docking modules around the rim */}
      {Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0]}>
            <boxGeometry args={[0.28, 0.18, 0.4]} />
            <meshStandardMaterial
              color={HULL}
              metalness={0.6}
              roughness={0.5}
            />
          </mesh>
        );
      })}
    </group>
  );
}

/** A satellite: boxy core, two solar panels, a dish antenna. */
function Satellite({ color }: { color: string }) {
  const g = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (g.current) g.current.rotation.y += delta * 0.3;
  });
  return (
    <group ref={g}>
      <mesh>
        <boxGeometry args={[0.7, 0.7, 1]} />
        <meshStandardMaterial
          color={HULL}
          metalness={0.7}
          roughness={0.35}
          emissive={color}
          emissiveIntensity={0.1}
        />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 1.15, 0, 0]}>
          <mesh>
            <boxGeometry args={[1.4, 0.04, 0.8]} />
            <meshStandardMaterial
              color={PANEL}
              metalness={0.3}
              roughness={0.6}
            />
          </mesh>
          <mesh>
            <boxGeometry args={[1.42, 0.05, 0.06]} />
            <meshBasicMaterial color={color} toneMapped={false} />
          </mesh>
        </group>
      ))}
      {/* dish */}
      <mesh position={[0, 0.55, 0.2]} rotation={[-0.5, 0, 0]}>
        <coneGeometry args={[0.34, 0.16, 16, 1, true]} />
        <meshStandardMaterial
          color={HULL}
          metalness={0.6}
          roughness={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 0.42, 0.2]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** A monolith: a tall faceted slab with glowing edges. */
function Monolith({ color, seed }: { color: string; seed: number }) {
  const g = useRef<THREE.Group>(null);
  const random = rng(seed);
  const lights = Array.from({ length: 5 }).map(() => random());
  useFrame((_, delta) => {
    if (g.current) g.current.rotation.y += delta * 0.18;
  });
  return (
    <group ref={g}>
      <mesh>
        <boxGeometry args={[0.9, 2.6, 0.5]} />
        <meshStandardMaterial
          color="#1a1f26"
          flatShading
          metalness={0.5}
          roughness={0.5}
          emissive={color}
          emissiveIntensity={0.08}
        />
      </mesh>
      {/* glowing edge frame */}
      <lineSegments>
        <edgesGeometry args={[new THREE.BoxGeometry(0.92, 2.62, 0.52)]} />
        <lineBasicMaterial color={color} toneMapped={false} />
      </lineSegments>
      {/* runes / lights climbing the face */}
      {lights.map((r, i) => (
        <mesh key={i} position={[(r - 0.5) * 0.5, -1 + i * 0.5, 0.26]}>
          <boxGeometry args={[0.12, 0.06, 0.02]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * A unique man-made structure standing in for each experience: a rotating ring
 * habitat, a satellite, or a monolith. Picked by `kind` so every job station
 * reads as a distinct object rather than a repeated island.
 */
export function OrbitalStructure({
  kind,
  position = [0, 0, 0],
  scale = 1,
  seed = 1,
  color = '#2bff88',
}: OrbitalStructureProps) {
  return (
    <Float speed={1} rotationIntensity={0.2} floatIntensity={0.7}>
      <group position={position} scale={scale}>
        {kind === 'ring-station' && <RingStation color={color} />}
        {kind === 'satellite' && <Satellite color={color} />}
        {kind === 'monolith' && <Monolith color={color} seed={seed} />}
        <pointLight color={color} intensity={3} distance={8} />
      </group>
    </Float>
  );
}
