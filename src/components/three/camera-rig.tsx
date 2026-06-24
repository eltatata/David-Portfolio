'use client';

import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { scrollState, setStationState } from '@/lib/scroll/scroll-store';
import { CAMERA_READ_DISTANCE, type StationDef } from './stations';

/**
 * Cinematic flight rig. Stations are scattered through space; the camera glides
 * along a smooth Catmull-Rom curve threaded through them, accelerating between
 * stations and easing to a near-stop ("dwell") at each one so the HUD can be
 * read. It banks into the turns, looks slightly ahead down the path, and adds a
 * damped pointer parallax. Everything runs in the frame loop — no re-renders.
 */
export function CameraRig({ stations }: { stations: StationDef[] }) {
  const { camera } = useThree();
  const n = stations.length;

  // Curve through all stations, plus a lead-in / lead-out so the very first and
  // last approaches are smooth. Station i corresponds to curve point index i+1.
  const curve = useMemo(() => {
    const pts = stations.map((s) => new THREE.Vector3(s.x, s.y, s.z));
    if (pts.length === 0) return null;
    const first = pts[0];
    const last = pts[pts.length - 1];
    const leadIn = first.clone().add(new THREE.Vector3(0, 1.2, 20));
    const beforeLast = pts.length > 1 ? pts[pts.length - 2] : leadIn;
    const leadOut = last
      .clone()
      .add(last.clone().sub(beforeLast).normalize().multiplyScalar(20));
    return new THREE.CatmullRomCurve3(
      [leadIn, ...pts, leadOut],
      false,
      'catmullrom',
      0.5,
    );
  }, [stations]);

  // Reusable scratch objects (avoid per-frame allocations).
  const pos = useRef(new THREE.Vector3());
  const tan = useRef(new THREE.Vector3());
  const look = useRef(new THREE.Vector3());
  const bank = useRef(0);
  const upVec = useRef(new THREE.Vector3(0, 1, 0));

  useFrame((_, delta) => {
    if (!curve || n === 0) return;

    const p = scrollState.progress;
    const m = n + 2; // total curve points (with lead-in/out)

    // Which station segment are we in, and how far through it.
    const seg = p * (n - 1);
    const i = Math.min(Math.max(Math.floor(seg), 0), Math.max(n - 2, 0));
    const tt = n > 1 ? seg - i : 0;

    // Ease within the segment → slow near each station (dwell), fast between.
    const eased = tt * tt * tt * (tt * (tt * 6 - 15) + 10); // smootherstep

    // Map to the global curve parameter (station i sits at (i+1)/(m-1)).
    const tA = (i + 1) / (m - 1);
    const tB = (i + 2) / (m - 1);
    const ct = THREE.MathUtils.clamp(
      n > 1 ? THREE.MathUtils.lerp(tA, tB, eased) : tA,
      0,
      1,
    );

    curve.getPoint(ct, pos.current);
    curve.getTangent(ct, tan.current).normalize();

    const px = scrollState.pointer.x;
    const py = scrollState.pointer.y;

    // Camera trails the current point by the read distance, along the path.
    const targetX =
      pos.current.x - tan.current.x * CAMERA_READ_DISTANCE + px * 1.6;
    const targetY =
      pos.current.y - tan.current.y * CAMERA_READ_DISTANCE + 0.5 + py * 1.1;
    const targetZ = pos.current.z - tan.current.z * CAMERA_READ_DISTANCE;

    const k = 1 - Math.pow(0.0016, delta);
    camera.position.x += (targetX - camera.position.x) * k;
    camera.position.y += (targetY - camera.position.y) * k;
    camera.position.z += (targetZ - camera.position.z) * k;

    // Bank into horizontal turns: roll proportional to the path's sideways lean.
    const targetBank = THREE.MathUtils.clamp(-tan.current.x * 0.55, -0.5, 0.5);
    bank.current += (targetBank - bank.current) * (1 - Math.pow(0.05, delta));
    upVec.current.set(Math.sin(bank.current), Math.cos(bank.current), 0);
    camera.up.copy(upVec.current);

    // Look a touch ahead down the curve, nudged by the pointer.
    curve.getPoint(Math.min(ct + 0.018, 1), look.current);
    look.current.x += px * 0.5;
    look.current.y += py * 0.4;
    camera.lookAt(look.current);

    // Publish active station + how "locked" we are, for the HUD.
    const distToStation = Math.min(tt, 1 - tt); // 0 at a station, 0.5 mid-flight
    const scan = 1 - THREE.MathUtils.clamp(distToStation / 0.33, 0, 1);
    const active = tt < 0.5 ? i : Math.min(i + 1, n - 1);
    setStationState(active, n > 1 ? scan : 1);
  });

  return null;
}
