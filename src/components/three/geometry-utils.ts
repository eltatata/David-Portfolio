import * as THREE from 'three';

/**
 * Deterministic pseudo-random generator (mulberry32) so procedural meshes are
 * stable across re-renders / SSR for a given seed.
 */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Pushes each vertex of a geometry by a small random amount along its own
 * direction to give faceted, organic low-poly silhouettes. Mutates + returns
 * the geometry with recomputed flat normals.
 */
export function jitterGeometry(
  geometry: THREE.BufferGeometry,
  amount: number,
  seed: number,
): THREE.BufferGeometry {
  const random = rng(seed);
  const pos = geometry.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const k = 1 + (random() - 0.5) * 2 * amount;
    v.multiplyScalar(k);
    pos.setXYZ(i, v.x, v.y, v.z);
  }

  geometry.computeVertexNormals();
  return geometry;
}
