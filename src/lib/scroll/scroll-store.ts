/**
 * Lightweight module-singleton bridge between GSAP ScrollTrigger (DOM world)
 * and the React Three Fiber scene. GSAP writes the normalized scroll progress
 * here on every `onUpdate`; the 3D camera/objects read it inside `useFrame`.
 *
 * Using a plain mutable object (instead of React state / zustand) means the
 * scroll → 3D sync happens without triggering any React re-render — the render
 * loop simply samples the latest value each frame. This keeps the experience
 * smooth even on long scroll timelines.
 */

export interface SceneStop {
  /** Section id, e.g. "about-me" */
  id: string;
  /** Normalized progress (0..1) where this stop is centered */
  at: number;
}

export interface ScrollState {
  /** Global scroll progress across the whole page, 0..1 */
  progress: number;
  /** Smoothed/damped pointer in normalized device space, -1..1 */
  pointer: { x: number; y: number };
  /** Per-section centers along the global progress axis */
  stops: SceneStop[];
  /** Index of the section currently closest to the viewport center */
  activeIndex: number;
  /**
   * Index of the station the camera is currently flying past / dwelling on.
   * Written by the camera rig each frame, read by the holographic HUD.
   */
  activeStation: number;
  /**
   * 0..1 "lock" value — how settled the camera is on the active station
   * (1 = parked and reading, 0 = mid-flight between stations). Drives the
   * HUD's "SCANNING → TARGET LOCKED" feel.
   */
  scan: number;
}

export const scrollState: ScrollState = {
  progress: 0,
  pointer: { x: 0, y: 0 },
  stops: [
    { id: 'about-me', at: 0 },
    { id: 'experience', at: 0.4 },
    { id: 'projects', at: 0.78 },
    { id: 'contact', at: 0.96 },
  ],
  activeIndex: 0,
  activeStation: 0,
  scan: 1,
};

export function setProgress(value: number) {
  scrollState.progress = Math.min(1, Math.max(0, value));
}

export function setPointer(x: number, y: number) {
  scrollState.pointer.x = x;
  scrollState.pointer.y = y;
}

export function setStationState(activeStation: number, scan: number) {
  scrollState.activeStation = activeStation;
  scrollState.scan = Math.min(1, Math.max(0, scan));
}
