import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { JUNGLE_STOPS, type QualityPreset } from "./config";
import { valueNoise2D } from "./math";
import type { RoadPath } from "./path";
import { terrainHeightAt } from "./terrain";

interface Placement {
  x: number;
  y: number;
  z: number;
  rotY: number;
  tiltX: number;
  tiltZ: number;
  scale: number;
  tint: THREE.Color;
}

interface BandInstances {
  trunk: Placement[];
  canopy: Placement[];
  blossom: Placement[];
  bush: Placement[];
  fern: Placement[];
  flower: Placement[];
}

interface LodBand {
  center: THREE.Vector3;
  near: THREE.Group;
  far: THREE.Group;
}

export interface Forest {
  group: THREE.Group;
  update: (cameraPosition: THREE.Vector3) => void;
  dispose: () => void;
}

/** Deterministic PRNG so the forest is identical on every visit. */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function withColor(
  geo: THREE.BufferGeometry,
  color: string,
  shadeByHeight = false,
): THREE.BufferGeometry {
  const pos = geo.getAttribute("position");
  const colors = new Float32Array(pos.count * 3);
  const base = new THREE.Color(color);
  const c = new THREE.Color();
  let minY = Infinity;
  let maxY = -Infinity;
  if (shadeByHeight) {
    for (let i = 0; i < pos.count; i++) {
      minY = Math.min(minY, pos.getY(i));
      maxY = Math.max(maxY, pos.getY(i));
    }
  }
  for (let i = 0; i < pos.count; i++) {
    c.copy(base);
    if (shadeByHeight && maxY > minY) {
      c.multiplyScalar(0.6 + ((pos.getY(i) - minY) / (maxY - minY)) * 0.55);
    }
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geo;
}

function merge(geometries: THREE.BufferGeometry[]): THREE.BufferGeometry {
  // CylinderGeometry is indexed while IcosahedronGeometry is not; mergeGeometries
  // requires both to share the same index state.
  const normalized = geometries.map((geo) => (geo.index ? geo.toNonIndexed() : geo));
  const merged = mergeGeometries(normalized, false);
  for (const geo of geometries) geo.dispose();
  for (const geo of normalized) if (!geometries.includes(geo)) geo.dispose();
  if (!merged) throw new Error("Failed to merge vegetation geometry");
  return merged;
}

/** Slightly irregular icosahedron blob for organic foliage. */
function foliageBlob(radius: number, seed: number, detail: number, color: string): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(radius, detail);
  const pos = geo.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const bump = 0.85 + valueNoise2D(x * 2.3 + seed, z * 2.3 + y * 1.7, seed) * 0.32;
    pos.setXYZ(i, x * bump, y * bump * 0.88, z * bump);
  }
  geo.computeVertexNormals();
  return withColor(geo, color);
}

function makeTrunkGeo(high: boolean): THREE.BufferGeometry {
  if (!high) {
    const trunk = new THREE.CylinderGeometry(0.14, 0.29, 4.6, 5, 1);
    trunk.translate(0, 2.3, 0);
    return withColor(trunk, "#4a3a2c", true);
  }
  const parts: THREE.BufferGeometry[] = [];
  const main = new THREE.CylinderGeometry(0.13, 0.3, 4.6, 8, 4);
  const pos = main.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    pos.setX(i, pos.getX(i) + Math.sin((pos.getY(i) + 2.3) * 0.55) * 0.1);
  }
  main.translate(0, 2.3, 0);
  main.computeVertexNormals();
  parts.push(withColor(main, "#4a3a2c", true));

  const branchSpecs: [number, number, number, number][] = [
    [0.62, 2.85, 0.9, 1],
    [-0.55, 3.25, 0.85, -1],
    [0.35, 3.7, 0.72, 0.4],
  ];
  for (const [tilt, height, length, dir] of branchSpecs) {
    const branch = new THREE.CylinderGeometry(0.045, 0.11, length, 6, 1);
    branch.rotateZ(tilt * dir);
    branch.rotateY(tilt * 2.1);
    branch.translate(dir * 0.35, height, 0);
    parts.push(withColor(branch, "#554233", true));
  }
  return merge(parts);
}

function makeCanopyGeo(high: boolean): THREE.BufferGeometry {
  if (!high) {
    const low = foliageBlob(1.6, 13, 0, "#356337");
    low.translate(0, 4.7, 0);
    return low;
  }
  const palette = ["#2d5a32", "#3b6e3a", "#487b3f", "#274f2e", "#588446"];
  const offsets: [number, number, number, number][] = [
    [0, 5.0, 0, 1.55],
    [-1.05, 4.35, 0.35, 1.15],
    [1.0, 4.45, -0.4, 1.2],
    [0.35, 5.55, 0.75, 1.05],
    [-0.55, 5.35, -0.8, 1.0],
    [0.15, 4.3, 1.05, 0.95],
  ];
  return merge(
    offsets.map(([x, y, z, r], i) => {
      const blob = foliageBlob(r, 20 + i * 17, 1, palette[i % palette.length]);
      blob.translate(x, y, z);
      return blob;
    }),
  );
}

function makeBlossomGeo(high: boolean): THREE.BufferGeometry {
  if (!high) {
    const blob = foliageBlob(0.95, 91, 0, "#f0a3d0");
    blob.translate(0, 5.15, 0);
    return blob;
  }
  const offsets: [number, number, number, number, string][] = [
    [-0.95, 4.95, 0.65, 0.62, "#f2a6d6"],
    [0.95, 5.05, -0.5, 0.68, "#ffc0e3"],
    [0.35, 5.85, 0.7, 0.58, "#f7b6dc"],
    [-0.5, 5.65, -0.85, 0.55, "#e993ca"],
  ];
  return merge(
    offsets.map(([x, y, z, r, color], i) => {
      const blob = foliageBlob(r, 110 + i * 13, 1, color);
      blob.translate(x, y, z);
      return blob;
    }),
  );
}

function makeBushGeo(high: boolean): THREE.BufferGeometry {
  if (!high) {
    const bush = foliageBlob(0.82, 41, 0, "#335d34");
    bush.translate(0, 0.55, 0);
    return bush;
  }
  return merge(
    ([
      [0, 0.55, 0, 0.82, "#366437"],
      [-0.55, 0.42, 0.3, 0.6, "#2a522f"],
      [0.55, 0.48, -0.25, 0.62, "#457440"],
    ] as [number, number, number, number, string][]).map(([x, y, z, r, color], i) => {
      const blob = foliageBlob(r, 50 + i * 19, 1, color);
      blob.translate(x, y, z);
      return blob;
    }),
  );
}

/** Tapered curved fern / broad-leaf clump. */
function makeFernGeo(high: boolean): THREE.BufferGeometry {
  const bladeCount = high ? 6 : 2;
  const parts: THREE.BufferGeometry[] = [];
  for (let b = 0; b < bladeCount; b++) {
    const angle = (b / bladeCount) * Math.PI * 2 + 0.3;
    const length = 0.9 + (b % 3) * 0.22;
    const width = 0.22;
    const positions = new Float32Array([
      -width * 0.35, 0, 0,
      width * 0.35, 0, 0,
      0, length * 0.55, length * 0.45,
      -width * 0.35, 0, 0,
      0, length * 0.55, length * 0.45,
      0, length * 0.85, length * 0.95,
      width * 0.35, 0, 0,
      0, length * 0.85, length * 0.95,
      width * 0.35, 0, 0,
    ]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.computeVertexNormals();
    geo.rotateY(angle);
    parts.push(withColor(geo, b % 2 === 0 ? "#4a7d3f" : "#36693a"));
  }
  return merge(parts);
}

/** Small cluster of wild flowers with stems. */
function makeFlowerGeo(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const specs: [number, number, number, string][] = [
    [0, 0.42, 0.14, "#ff86c4"],
    [0.22, 0.32, -0.12, "#ffd479"],
    [-0.2, 0.36, 0.1, "#f6a8dc"],
  ];
  for (const [x, h, z, color] of specs) {
    const stem = new THREE.CylinderGeometry(0.015, 0.02, h, 4);
    stem.translate(x, h / 2, z);
    parts.push(withColor(stem, "#3d6a39"));

    const head = new THREE.IcosahedronGeometry(0.11, 0);
    head.scale(1, 0.55, 1);
    head.translate(x, h + 0.03, z);
    parts.push(withColor(head, color));
  }
  return merge(parts);
}

function slopeAt(path: RoadPath, x: number, z: number): number {
  const h = terrainHeightAt(path, x, z);
  const dx = Math.abs(terrainHeightAt(path, x + 0.8, z) - h);
  const dz = Math.abs(terrainHeightAt(path, x, z + 0.8) - h);
  return Math.hypot(dx, dz) / 0.8;
}

function greenTint(rand: () => number): THREE.Color {
  return new THREE.Color().setHSL(0.27 + rand() * 0.09, 0.1 + rand() * 0.16, 0.8 + rand() * 0.2);
}

function makeInstanced(
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  placements: Placement[],
  castShadow: boolean,
  receiveShadow: boolean,
): THREE.InstancedMesh | null {
  if (placements.length === 0) return null;
  const mesh = new THREE.InstancedMesh(geo, mat, placements.length);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < placements.length; i++) {
    const p = placements[i];
    dummy.position.set(p.x, p.y - 0.07, p.z);
    dummy.rotation.set(p.tiltX, p.rotY, p.tiltZ);
    dummy.scale.setScalar(p.scale);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    mesh.setColorAt(i, p.tint);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  return mesh;
}

export function createForest(path: RoadPath, preset: QualityPreset): Forest {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Shared geometries & materials for both LOD levels.
  const trunkHigh = track(makeTrunkGeo(true));
  const trunkLow = track(makeTrunkGeo(false));
  const canopyHigh = track(makeCanopyGeo(true));
  const canopyLow = track(makeCanopyGeo(false));
  const blossomHigh = track(makeBlossomGeo(true));
  const blossomLow = track(makeBlossomGeo(false));
  const bushHigh = track(makeBushGeo(true));
  const bushLow = track(makeBushGeo(false));
  const fernHigh = track(makeFernGeo(true));
  const fernLow = track(makeFernGeo(false));
  const flowerGeo = track(makeFlowerGeo());

  const barkMat = track(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }));
  const foliageMat = track(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 }));
  const fernMat = track(
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide }),
  );
  const blossomMat = track(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.72,
      emissive: new THREE.Color("#5a163c"),
      emissiveIntensity: 0.18,
    }),
  );
  const flowerMat = track(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.7,
      emissive: new THREE.Color("#3a0f28"),
      emissiveIntensity: 0.14,
    }),
  );

  const center = new THREE.Vector3();
  const side = new THREE.Vector3();
  const stopPoints = JUNGLE_STOPS.map((stop) => path.pointAt(stop.u));
  const bands: LodBand[] = [];

  for (let b = 0; b < preset.bands; b++) {
    const rand = rng(1337 + b * 7919);
    const u0 = b / preset.bands;
    const u1 = (b + 1) / preset.bands;
    const items: BandInstances = {
      trunk: [], canopy: [], blossom: [], bush: [], fern: [], flower: [],
    };

    const place = (target: Placement[], dMin: number, dRange: number, scaleMin: number, scaleRange: number) => {
      const u = u0 + rand() * (u1 - u0);
      path.pointAt(u, center);
      path.sideAt(u, side);
      const dir = rand() < 0.5 ? -1 : 1;
      const d = dMin + Math.pow(rand(), 0.75) * dRange;
      const x = center.x + side.x * d * dir;
      const z = center.z + side.z * d * dir;

      // Keep the three stop clearings open for signs and animals.
      for (const stop of stopPoints) {
        if (Math.hypot(x - stop.x, z - stop.z) < 4.6) return;
      }
      if (slopeAt(path, x, z) > 0.44) return;

      target.push({
        x,
        y: terrainHeightAt(path, x, z),
        z,
        rotY: rand() * Math.PI * 2,
        tiltX: (rand() - 0.5) * 0.08,
        tiltZ: (rand() - 0.5) * 0.08,
        scale: scaleMin + rand() * scaleRange,
        tint: greenTint(rand),
      });
    };

    for (let i = 0; i < preset.treesPerBand; i++) {
      const before = items.trunk.length;
      place(items.trunk, 5.8, 34, 0.78, 0.85);
      if (items.trunk.length === before) continue;
      const tree = items.trunk[items.trunk.length - 1];
      items.canopy.push({ ...tree, tint: greenTint(rand) });
      if (rand() < 0.14) {
        items.blossom.push({ ...tree, tint: new THREE.Color().setHSL(0.91 + rand() * 0.05, 0.45, 0.86) });
      }
    }
    for (let i = 0; i < preset.bushesPerBand; i++) place(items.bush, 4.8, 18, 0.7, 0.95);
    for (let i = 0; i < preset.fernsPerBand; i++) place(items.fern, 4.3, 7.5, 0.65, 0.7);
    for (let i = 0; i < preset.flowersPerBand; i++) place(items.flower, 4.4, 8.5, 0.75, 0.6);

    const near = new THREE.Group();
    const far = new THREE.Group();
    const add = (parent: THREE.Group, mesh: THREE.InstancedMesh | null) => {
      if (mesh) parent.add(mesh);
    };

    add(near, makeInstanced(trunkHigh, barkMat, items.trunk, true, true));
    add(near, makeInstanced(canopyHigh, foliageMat, items.canopy, true, true));
    add(near, makeInstanced(blossomHigh, blossomMat, items.blossom, false, false));
    add(near, makeInstanced(bushHigh, foliageMat, items.bush, true, true));
    add(near, makeInstanced(fernHigh, fernMat, items.fern, false, true));
    add(near, makeInstanced(flowerGeo, flowerMat, items.flower, false, false));

    add(far, makeInstanced(trunkLow, barkMat, items.trunk, false, false));
    add(far, makeInstanced(canopyLow, foliageMat, items.canopy, false, false));
    add(far, makeInstanced(blossomLow, blossomMat, items.blossom, false, false));
    add(far, makeInstanced(bushLow, foliageMat, items.bush, false, false));
    add(far, makeInstanced(fernLow, fernMat, items.fern, false, false));

    group.add(near, far);
    bands.push({ center: path.pointAt((u0 + u1) * 0.5), near, far });
  }

  const update = (cameraPosition: THREE.Vector3) => {
    for (const band of bands) {
      const dist = Math.hypot(
        cameraPosition.x - band.center.x,
        cameraPosition.z - band.center.z,
      );
      const visible = dist < preset.lodFarDistance;
      const useNear = dist < preset.lodNearDistance;
      band.near.visible = visible && useNear;
      band.far.visible = visible && !useNear;
    }
  };

  return {
    group,
    update,
    dispose: () => {
      for (const item of disposables) item.dispose();
    },
  };
}
