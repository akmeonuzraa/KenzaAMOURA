import * as THREE from "three";
import { clamp, valueNoise1D } from "./math";

/** The winding road centreline, running from z = +12 to z = -152. */
const CONTROL_XZ: readonly [number, number][] = [
  [0, 12],
  [-7, -10],
  [9, -34],
  [-11, -58],
  [8, -82],
  [-9, -106],
  [10, -128],
  [0, -152],
];

/** Smooth rolling elevation for the road so it never looks flat or bumpy. */
export function roadElevation(u: number): number {
  const gentle = Math.sin(u * Math.PI * 3.2) * 0.65;
  const wave = (valueNoise1D(u * 5.5, 23) - 0.5) * 1.1;
  return 0.8 + gentle + wave;
}

export interface RoadSample {
  u: number;
  x: number;
  y: number;
  z: number;
}

export interface NearestRoad {
  u: number;
  distance: number;
  elevation: number;
}

/**
 * Arc-length-parameterised road curve with a fast spatial lookup for
 * terrain generation. Because z decreases monotonically along the path,
 * samples sorted by z let us binary-search instead of scanning all points.
 */
export class RoadPath {
  readonly curve: THREE.CatmullRomCurve3;
  readonly samples: RoadSample[];
  private readonly sampleCount = 640;

  constructor() {
    const points = CONTROL_XZ.map(([x, z]) => new THREE.Vector3(x, 0, z));
    this.curve = new THREE.CatmullRomCurve3(points, false, "centripetal", 0.5);

    this.samples = [];
    for (let i = 0; i <= this.sampleCount; i++) {
      const u = i / this.sampleCount;
      const p = this.curve.getPointAt(u);
      this.samples.push({ u, x: p.x, y: roadElevation(u), z: p.z });
    }
    this.samples.sort((a, b) => b.z - a.z);
  }

  pointAt(u: number, out = new THREE.Vector3()): THREE.Vector3 {
    const clamped = clamp(u, 0, 1);
    const p = this.curve.getPointAt(clamped);
    return out.set(p.x, roadElevation(clamped), p.z);
  }

  tangentAt(u: number, out = new THREE.Vector3()): THREE.Vector3 {
    const clamped = clamp(u, 0, 1);
    const a = this.pointAt(Math.max(0, clamped - 0.003), new THREE.Vector3());
    const b = this.pointAt(Math.min(1, clamped + 0.003), new THREE.Vector3());
    return out.subVectors(b, a).normalize();
  }

  /** Horizontal unit vector perpendicular to the road tangent. */
  sideAt(u: number, out = new THREE.Vector3()): THREE.Vector3 {
    const tangent = this.tangentAt(u, new THREE.Vector3());
    return out.set(-tangent.z, 0, tangent.x).normalize();
  }

  nearest(x: number, z: number): NearestRoad {
    const samples = this.samples;
    let lo = 0;
    let hi = samples.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (samples[mid].z > z) lo = mid + 1;
      else hi = mid;
    }

    const start = Math.max(0, lo - 16);
    const end = Math.min(samples.length - 1, lo + 16);
    let bestIdx = start;
    let bestDistSq = Infinity;
    for (let i = start; i <= end; i++) {
      const dx = samples[i].x - x;
      const dz = samples[i].z - z;
      const d2 = dx * dx + dz * dz;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        bestIdx = i;
      }
    }

    let bestU = samples[bestIdx].u;
    let bestElev = samples[bestIdx].y;
    for (const j of [bestIdx - 1, bestIdx + 1]) {
      if (j < 0 || j >= samples.length) continue;
      const a = samples[bestIdx];
      const b = samples[j];
      const vx = b.x - a.x;
      const vz = b.z - a.z;
      const lenSq = vx * vx + vz * vz;
      if (lenSq < 1e-6) continue;
      const t = clamp(((x - a.x) * vx + (z - a.z) * vz) / lenSq, 0, 1);
      const px = a.x + vx * t;
      const pz = a.z + vz * t;
      const d2 = (px - x) * (px - x) + (pz - z) * (pz - z);
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        bestU = a.u + (b.u - a.u) * t;
        bestElev = a.y + (b.y - a.y) * t;
      }
    }

    return { u: bestU, distance: Math.sqrt(bestDistSq), elevation: bestElev };
  }
}
