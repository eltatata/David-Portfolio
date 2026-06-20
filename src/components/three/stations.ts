/**
 * Station layout for the integrated world. Every piece of portfolio content
 * (intro, each job, each project, contact) becomes a "station" — a distinctive
 * space object the camera flies past as you scroll. The content itself is no
 * longer welded to the object: it is surfaced by the screen-space holographic
 * HUD that "scans" whatever station the camera is currently dwelling on.
 *
 * Stations are scattered widely across X / Y / Z (big alternating swings,
 * variable depth gaps) instead of sitting in a single straight line, so the
 * flight feels like a real journey through dispersed islands.
 */

import { rng } from './geometry-utils';

export type StationKind = 'about' | 'job' | 'project' | 'contact';

/** Distinctive object that represents a station in the world. */
export type SignatureKind =
  | 'crystal'
  | 'ring-station'
  | 'satellite'
  | 'monolith'
  | 'ringed-planet'
  | 'asteroid-cluster'
  | 'planet'
  | 'black-hole';

export interface StationDef {
  id: string;
  kind: StationKind;
  /** index within its own group (job 0..n, project 0..n) */
  dataIndex: number;
  /** distinctive object rendered for this station */
  signature: SignatureKind;
  /** accent color tying the object + HUD together */
  accent: string;
  x: number;
  y: number;
  z: number;
  /** normalized progress (0..1) where the camera sits at this station */
  at: number;
}

const READ_DIST = 9; // how far in front of a station the camera rests
export const CAMERA_READ_DISTANCE = READ_DIST;

/** Signature objects assigned per group, cycled so variety holds for any count. */
const JOB_SIGNATURES: SignatureKind[] = ['ring-station', 'satellite', 'monolith'];
const PROJECT_SIGNATURES: SignatureKind[] = [
  'ringed-planet',
  'asteroid-cluster',
  'planet',
];

/** Accent palette — green cosmos with a couple of cooler cyans/teals. */
const ACCENTS: Record<SignatureKind, string> = {
  crystal: '#2bff88',
  'ring-station': '#16a06a',
  satellite: '#7cf6ff',
  monolith: '#23b07c',
  'ringed-planet': '#48d1a0',
  'asteroid-cluster': '#2bff88',
  planet: '#5fd0ff',
  'black-hole': '#9b7bff',
};

function signatureFor(kind: StationKind, dataIndex: number): SignatureKind {
  if (kind === 'about') return 'crystal';
  if (kind === 'contact') return 'black-hole';
  if (kind === 'job') return JOB_SIGNATURES[dataIndex % JOB_SIGNATURES.length];
  return PROJECT_SIGNATURES[dataIndex % PROJECT_SIGNATURES.length];
}

/** Builds the ordered, widely-dispersed list of stations. */
export function buildStations(
  jobCount: number,
  projectCount: number,
): StationDef[] {
  const seq: { id: string; kind: StationKind; dataIndex: number }[] = [
    { id: 'about-me', kind: 'about', dataIndex: 0 },
  ];
  for (let i = 0; i < jobCount; i++) {
    seq.push({ id: i === 0 ? 'experience' : `job-${i}`, kind: 'job', dataIndex: i });
  }
  for (let i = 0; i < projectCount; i++) {
    seq.push({
      id: i === 0 ? 'projects' : `project-${i}`,
      kind: 'project',
      dataIndex: i,
    });
  }
  seq.push({ id: 'contact', kind: 'contact', dataIndex: 0 });

  const n = seq.length;
  const random = rng(7);
  let z = 0;

  return seq.map((s, i) => {
    // Variable depth gap so stations are not equidistant (first one stays at 0).
    if (i > 0) {
      const gap = 20 + random() * 12; // 20..32 world units
      z -= gap;
    }

    // Wide, alternating horizontal swing — left / right zig-zag with jitter.
    const side = i % 2 === 0 ? 1 : -1;
    const x = i === 0 ? 0 : side * (6.5 + random() * 5.5); // ±6.5..±12
    // Notable vertical swing so some islands sit high, others low.
    const y = i === 0 ? 0.4 : (random() - 0.5) * 9; // ~ -4.5..4.5

    const signature = signatureFor(s.kind, s.dataIndex);

    return {
      ...s,
      signature,
      accent: ACCENTS[signature],
      x,
      y,
      z,
      at: n > 1 ? i / (n - 1) : 0,
    };
  });
}

/** Progress target (0..1) for a navbar section id. */
export function progressForSection(
  stations: StationDef[],
  sectionId: string,
): number {
  const found = stations.find((s) => s.id === sectionId);
  return found ? found.at : 0;
}
