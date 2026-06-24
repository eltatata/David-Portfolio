/**
 * Station layout for the integrated world. Every piece of portfolio content
 * (intro, each job, each project, contact) becomes a "station" — and each one
 * is now a recognizable body of the solar system that the camera flies past as
 * you scroll:
 *
 *   • About me  → the Sun (the origin everything orbits)
 *   • Jobs + projects → the planets in order, Mercury … Neptune
 *   • Anything past Neptune (there are more stations than planets) → a man-made
 *     object instead: a satellite, an asteroid cluster, or a spaceship
 *   • Contact   → a black hole (the final destination)
 *
 * The content itself is not welded to the object: it is surfaced by the
 * screen-space holographic HUD that "scans" whatever body the camera is
 * currently dwelling on. Bodies are scattered widely across X / Y / Z so the
 * flight feels like a real journey through the system.
 */

import { rng } from './geometry-utils';

export type StationKind = 'about' | 'job' | 'project' | 'contact';

/** A celestial body (or man-made object) that represents a station. */
export type CelestialBody =
  | 'sun'
  | 'mercury'
  | 'venus'
  | 'earth'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune'
  | 'pluto'
  | 'satellite'
  | 'asteroid'
  | 'ship'
  | 'black-hole';

export interface StationDef {
  id: string;
  kind: StationKind;
  /** index within its own group (job 0..n, project 0..n) */
  dataIndex: number;
  /** celestial body rendered for this station */
  body: CelestialBody;
  /** human-readable designation surfaced by the HUD, e.g. "MERCURY" */
  bodyName: string;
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

/** The planets (plus Pluto), assigned in flight order to jobs then projects. */
const PLANETS: CelestialBody[] = [
  'mercury',
  'venus',
  'earth',
  'mars',
  'jupiter',
  'saturn',
  'uranus',
  'neptune',
  'pluto',
];

/** Used once the planets run out, cycled so any extra station still varies. */
const FILLERS: CelestialBody[] = ['satellite', 'asteroid', 'ship'];

/** Accent palette — each body keeps a representative real-world tint. */
const ACCENTS: Record<CelestialBody, string> = {
  sun: '#ffb13c',
  mercury: '#b9a89a',
  venus: '#e8cf94',
  earth: '#5aa9ff',
  mars: '#e2683c',
  jupiter: '#e6bd84',
  saturn: '#efe0a0',
  uranus: '#9fe5e0',
  neptune: '#6a86ff',
  pluto: '#cdbfa8',
  satellite: '#7cf6ff',
  asteroid: '#c9b486',
  ship: '#7cffc4',
  'black-hole': '#9b7bff',
};

/** Display designations surfaced by the targeting HUD. */
const BODY_NAMES: Record<CelestialBody, string> = {
  sun: 'SUN',
  mercury: 'MERCURY',
  venus: 'VENUS',
  earth: 'EARTH',
  mars: 'MARS',
  jupiter: 'JUPITER',
  saturn: 'SATURN',
  uranus: 'URANUS',
  neptune: 'NEPTUNE',
  pluto: 'PLUTO',
  satellite: 'SATELLITE',
  asteroid: 'ASTEROID FIELD',
  ship: 'EXPLORER SHIP',
  'black-hole': 'BLACK HOLE',
};

/** Builds the ordered, widely-dispersed list of stations. */
export function buildStations(
  jobCount: number,
  projectCount: number,
): StationDef[] {
  const seq: { id: string; kind: StationKind; dataIndex: number }[] = [
    { id: 'about-me', kind: 'about', dataIndex: 0 },
  ];
  for (let i = 0; i < jobCount; i++) {
    seq.push({
      id: i === 0 ? 'experience' : `job-${i}`,
      kind: 'job',
      dataIndex: i,
    });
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
  // Walks the planets in order across every job/project between Sun and contact.
  let planetCursor = 0;

  return seq.map((s, i) => {
    // Variable depth gap so bodies are not equidistant (first one stays at 0).
    if (i > 0) {
      const gap = 24 + random() * 12; // 24..36 world units
      z -= gap;
    }

    // Wide, alternating horizontal swing — left / right zig-zag with jitter.
    const side = i % 2 === 0 ? 1 : -1;
    const x = i === 0 ? 0 : side * (6.5 + random() * 5.5); // ±6.5..±12
    // Notable vertical swing so some bodies sit high, others low.
    const y = i === 0 ? 0.4 : (random() - 0.5) * 9; // ~ -4.5..4.5

    let body: CelestialBody;
    if (s.kind === 'about') {
      body = 'sun';
    } else if (s.kind === 'contact') {
      body = 'black-hole';
    } else if (planetCursor < PLANETS.length) {
      body = PLANETS[planetCursor++];
    } else {
      body = FILLERS[(planetCursor++ - PLANETS.length) % FILLERS.length];
    }

    return {
      ...s,
      body,
      bodyName: BODY_NAMES[body],
      accent: ACCENTS[body],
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
