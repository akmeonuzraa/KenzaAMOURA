import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { JUNGLE_STOPS, type QualityPreset } from "./config";
import { lakeInfo } from "./terrain";
import { clamp, valueNoise2D } from "./math";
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
  scaleXZ: number;
  scaleY: number;
  tint: THREE.Color;
}

interface BandInstances {
  trunk: Placement[];
  canopy: Placement[];
  blossom: Placement[];
  bush: Placement[];
  fern: Placement[];
  flower: Placement[];
  farTree: Placement[];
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

type ColorModifier = (x: number, y: number, z: number) => THREE.Color;

function withColor(
  geo: THREE.BufferGeometry,
  color: string,
  modifier?: ColorModifier,
): THREE.BufferGeometry {
  const pos = geo.getAttribute("position");
  const colors = new Float32Array(pos.count * 3);
  const base = new THREE.Color(color);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    c.copy(base);
    if (modifier) c.multiply(modifier(x, y, z));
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
function foliageBlob(
  radius: number,
  seed: number,
  detail: number,
  color: string,
  litTop = false,
): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(radius, detail);
  const pos = geo.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const bump = 0.84 + valueNoise2D(x * 2.3 + seed, z * 2.3 + y * 1.7, seed) * 0.34;
    pos.setXYZ(i, x * bump, y * bump * 0.88, z * bump);
  }
  geo.computeVertexNormals();
  const shade = litTop
    ? (y: number) => new THREE.Color().setScalar(clamp(0.7 + (y / radius + 0.5) * 0.6, 0.68, 1.3))
    : undefined;
  return withColor(geo, color, shade);
}

/** Bark with moss creeping up the damp base and vertical grain streaks. */
function barkColor(x: number, y: number, z: number): THREE.Color {
  const moss = clamp((1.3 - y) / 1.3, 0, 1) * 0.55;
  const grain = 0.78 + valueNoise2D(x * 7 + z * 3, y * 2.4, 313) * 0.38;
  const c = new THREE.Color().setScalar(grain * (0.8 + y * 0.05));
  c.lerp(new THREE.Color("#7fa868"), moss);
  return c;
}

function makeTrunkGeo(high: boolean): THREE.BufferGeometry {
  if (!high) {
    const trunk = new THREE.CylinderGeometry(0.14, 0.29, 4.6, 5, 1);
    trunk.translate(0, 2.3, 0);
    return withColor(trunk, "#4a3a2c", barkColor);
  }
  const parts: THREE.BufferGeometry[] = [];
  const main = new THREE.CylinderGeometry(0.13, 0.3, 4.6, 8, 4);
  const pos = main.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    pos.setX(i, pos.getX(i) + Math.sin((pos.getY(i) + 2.3) * 0.55) * 0.1);
  }
  main.translate(0, 2.3, 0);
  main.computeVertexNormals();
  parts.push(withColor(main, "#4a3a2c", barkColor));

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
    parts.push(withColor(branch, "#554233", barkColor));
  }
  return merge(parts);
}

function makeCanopyGeo(high: boolean): THREE.BufferGeometry {
  if (!high) {
    const low = foliageBlob(1.6, 13, 0, "#396b3a", true);
    low.translate(0, 4.7, 0);
    return low;
  }
  // Deep shaded underside, emerald mid-layer, sunlit olive-lime crown.
  const palette = ["#234c2c", "#2f6033", "#3c713b", "#4c8140", "#63924b", "#2a5631"];
  const offsets: [number, number, number, number][] = [
    [0, 5.05, 0, 1.6],
    [-1.05, 4.3, 0.35, 1.18],
    [1.0, 4.4, -0.4, 1.22],
    [0.35, 5.6, 0.75, 1.08],
    [-0.55, 5.4, -0.8, 1.02],
    [0.15, 4.25, 1.05, 0.96],
    [0.7, 5.15, -0.95, 0.9],
  ];
  return merge(
    offsets.map(([x, y, z, r], i) => {
      const blob = foliageBlob(r, 20 + i * 17, 1, palette[i % palette.length], true);
      blob.translate(x, y, z);
      return blob;
    }),
  );
}

/** Single low-poly trunk + canopy silhouette for far bands (1 draw call). */
function makeFarTreeGeo(): THREE.BufferGeometry {
  const trunk = new THREE.CylinderGeometry(0.14, 0.3, 4.6, 5, 1);
  trunk.translate(0, 2.3, 0);
  withColor(trunk, "#4a3a2c", barkColor);

  const canopy = foliageBlob(1.65, 13, 0, "#396b3a", true);
  canopy.translate(0, 4.7, 0);
  return merge([trunk, canopy]);
}

function makeBlossomGeo(high: boolean): THREE.BufferGeometry {
  if (!high) {
    const blob = foliageBlob(1.0, 91, 0, "#f2a6d6");
    blob.translate(0, 5.15, 0);
    return blob;
  }
  const offsets: [number, number, number, number, string][] = [
    [-1.0, 4.95, 0.65, 0.7, "#f4aad9"],
    [1.0, 5.05, -0.5, 0.76, "#ffd2eb"],
    [0.35, 5.9, 0.7, 0.64, "#f9c0e0"],
    [-0.5, 5.7, -0.85, 0.62, "#e997cf"],
    [0.0, 4.5, -0.9, 0.55, "#ffd8ee"],
  ];
  return merge(
    offsets.map(([x, y, z, r, color], i) => {
      const blob = foliageBlob(r, 110 + i * 13, 1, color, true);
      blob.translate(x, y, z);
      return blob;
    }),
  );
}

function makeBushGeo(high: boolean): THREE.BufferGeometry {
  if (!high) {
    const bush = foliageBlob(0.85, 41, 0, "#376639", true);
    bush.translate(0, 0.55, 0);
    return bush;
  }
  return merge(
    ([
      [0, 0.55, 0, 0.85, "#3b6e3c"],
      [-0.58, 0.42, 0.3, 0.64, "#29532f"],
      [0.58, 0.5, -0.25, 0.66, "#4c7d42"],
      [0.15, 0.78, 0.35, 0.52, "#5c8b48"],
    ] as [number, number, number, number, string][]).map(([x, y, z, r, color], i) => {
      const blob = foliageBlob(r, 50 + i * 19, 1, color, true);
      blob.translate(x, y, z);
      return blob;
    }),
  );
}

/** Tapered curved fern / broad-leaf clump. */
function makeFernGeo(high: boolean): THREE.BufferGeometry {
  const bladeCount = high ? 7 : 3;
  const parts: THREE.BufferGeometry[] = [];
  for (let b = 0; b < bladeCount; b++) {
    const angle = (b / bladeCount) * Math.PI * 2 + 0.3;
    const length = 0.9 + (b % 3) * 0.24;
    const width = 0.24;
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
    parts.push(withColor(geo, b % 3 === 0 ? "#5c9146" : b % 2 === 0 ? "#487b3e" : "#35683a"));
  }
  return merge(parts);
}

/** Small cluster of wild flowers with stems. */
function makeFlowerGeo(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const specs: [number, number, number, string][] = [
    [0, 0.44, 0.14, "#ff86c4"],
    [0.23, 0.33, -0.12, "#ffd479"],
    [-0.21, 0.37, 0.1, "#f6a8dc"],
    [-0.06, 0.29, -0.24, "#ffe9ba"],
  ];
  for (const [x, h, z, color] of specs) {
    const stem = new THREE.CylinderGeometry(0.015, 0.02, h, 4);
    stem.translate(x, h / 2, z);
    parts.push(withColor(stem, "#43723d"));

    const head = new THREE.IcosahedronGeometry(0.12, 0);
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
  return new THREE.Color().setHSL(0.26 + rand() * 0.1, 0.12 + rand() * 0.18, 0.82 + rand() * 0.18);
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
    dummy.scale.set(p.scale * p.scaleXZ, p.scale * p.scaleY, p.scale * p.scaleXZ);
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

  const trunkHigh = track(makeTrunkGeo(true));
  const canopyHigh = track(makeCanopyGeo(true));
  const blossomHigh = track(makeBlossomGeo(true));
  const bushHigh = track(makeBushGeo(true));
  const fernHigh = track(makeFernGeo(true));
  const flowerGeo = track(makeFlowerGeo());
  const farTree = track(makeFarTreeGeo());
  const bushLow = track(makeBushGeo(false));

  const barkMat = track(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }));
  const foliageMat = track(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.84 }));
  const fernMat = track(
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide }),
  );
  const blossomMat = track(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.68,
      emissive: new THREE.Color("#6b1d48"),
      emissiveIntensity: 0.26,
    }),
  );
  const flowerMat = track(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.68,
      emissive: new THREE.Color("#4a1532"),
      emissiveIntensity: 0.2,
    }),
  );

  const center = new THREE.Vector3();
  const side = new THREE.Vector3();
  const stopPoints = JUNGLE_STOPS.map((stop) => path.pointAt(stop.u));
  const lake = lakeInfo(path);
  const bands: LodBand[] = [];

  for (let b = 0; b < preset.bands; b++) {
    const rand = rng(1337 + b * 7919);
    const u0 = b / preset.bands;
    const u1 = (b + 1) / preset.bands;
    const items: BandInstances = {
      trunk: [], canopy: [], blossom: [], bush: [], fern: [], flower: [], farTree: [],
    };

    const makePlacement = (
      u: number,
      d: number,
      dir: number,
      scaleMin: number,
      scaleRange: number,
      leanTowardRoad = 0,
    ): Placement | null => {
      path.pointAt(u, center);
      path.sideAt(u, side);
      const x = center.x + side.x * d * dir;
      const z = center.z + side.z * d * dir;
      for (const stop of stopPoints) {
        if (Math.hypot(x - stop.x, z - stop.z) < 6.8) return null;
      }
      if (Math.hypot((x - lake.x) / (lake.rx * 1.75), (z - lake.z) / (lake.rz * 1.75)) < 1) return null;
      if (slopeAt(path, x, z) > 0.44) return null;
      return {
        x,
        y: terrainHeightAt(path, x, z),
        z,
        rotY: rand() * Math.PI * 2,
        tiltX: (rand() - 0.5) * 0.07 - side.z * leanTowardRoad * dir,
        tiltZ: (rand() - 0.5) * 0.07 + side.x * leanTowardRoad * dir,
        scale: scaleMin + rand() * scaleRange,
        scaleXZ: 0.82 + rand() * 0.4,
        scaleY: 0.85 + rand() * 0.55,
        tint: greenTint(rand),
      };
    };

    // Trees in three radial layers so the road corridor frames the view and
    // the outer ridges stay forested instead of bare.
    for (let i = 0; i < preset.treesPerBand; i++) {
      const layer = rand();
      const [dMin, dRange, scaleMin, scaleRange, lean] =
        layer < 0.36 ? [6.0, 7.0, 0.85, 0.65, 0.055]
        : layer < 0.72 ? [13.0, 15.0, 0.82, 0.85, 0.02]
        : [26.0, 30.0, 0.9, 0.95, 0];
      const tree = makePlacement(u0 + rand() * (u1 - u0), dMin + Math.pow(rand(), 0.8) * dRange, rand() < 0.5 ? -1 : 1, scaleMin, scaleRange, lean);
      if (!tree) continue;
      items.trunk.push(tree);
      items.canopy.push({ ...tree, tint: greenTint(rand) });
      items.farTree.push(tree);
      if (rand() < 0.15) {
        items.blossom.push({ ...tree, tint: new THREE.Color().setHSL(0.91 + rand() * 0.05, 0.4, 0.88) });
      }
      // Bushes often sprout at the base of a tree.
      if (rand() < 0.35) {
        const a = rand() * Math.PI * 2;
        const bx = tree.x + Math.cos(a) * 1.4;
        const bz = tree.z + Math.sin(a) * 1.4;
        items.bush.push({
          ...tree,
          x: bx,
          y: terrainHeightAt(path, bx, bz),
          z: bz,
          rotY: rand() * Math.PI * 2,
          scale: 0.65 + rand() * 0.55,
          tint: greenTint(rand),
        });
      }
    }

    // Deliberate flowering framing at each stop.
    for (let s = 0; s < JUNGLE_STOPS.length; s++) {
      const stopU = JUNGLE_STOPS[s].u;
      if (stopU < u0 || stopU >= u1) continue;
      const dir = s % 2 === 0 ? -1 : 1;
      const framed = makePlacement(stopU, 6.8, dir, 1.05, 0.35, 0.07);
      if (framed) {
        items.trunk.push(framed);
        items.canopy.push({ ...framed, tint: greenTint(rand) });
        items.farTree.push(framed);
        items.blossom.push({ ...framed, tint: new THREE.Color("#ffd2eb") });
      }
    }

    // Patch-masked undergrowth: ferns and flowers grow in clumps, not evenly.
    for (let i = 0; i < preset.bushesPerBand; i++) {
      const u = u0 + rand() * (u1 - u0);
      const d = 4.8 + Math.pow(rand(), 0.85) * 18;
      const dir = rand() < 0.5 ? -1 : 1;
      path.pointAt(u, center);
      path.sideAt(u, side);
      const px = center.x + side.x * d * dir;
      const pz = center.z + side.z * d * dir;
      if (valueNoise2D(px * 0.09, pz * 0.09, 557) < 0.3) continue;
      const bush = makePlacement(u, d, dir, 0.65, 0.9);
      if (bush) items.bush.push(bush);
    }

    for (let i = 0; i < preset.fernsPerBand; i++) {
      const u = u0 + rand() * (u1 - u0);
      const d = 4.3 + rand() * 8.5;
      const dir = rand() < 0.5 ? -1 : 1;
      const patch = makePlacement(u, d, dir, 0.6, 0.65);
      if (!patch) continue;
      const n = 1 + Math.floor(rand() * 3);
      for (let k = 0; k < n; k++) {
        const a = rand() * Math.PI * 2;
        const r = rand() * 0.9;
        const fx = patch.x + Math.cos(a) * r;
        const fz = patch.z + Math.sin(a) * r;
        items.fern.push({
          ...patch,
          x: fx,
          y: terrainHeightAt(path, fx, fz),
          z: fz,
          rotY: rand() * Math.PI * 2,
          scale: patch.scale * (0.75 + rand() * 0.5),
        });
      }
    }

    for (let i = 0; i < preset.flowersPerBand; i++) {
      const u = u0 + rand() * (u1 - u0);
      const d = 4.4 + rand() * 9.0;
      const dir = rand() < 0.5 ? -1 : 1;
      const patch = makePlacement(u, d, dir, 0.75, 0.55);
      if (!patch) continue;
      const n = 2 + Math.floor(rand() * 3);
      for (let k = 0; k < n; k++) {
        const a = rand() * Math.PI * 2;
        const r = rand() * 0.7;
        const fx = patch.x + Math.cos(a) * r;
        const fz = patch.z + Math.sin(a) * r;
        items.flower.push({
          ...patch,
          x: fx,
          y: terrainHeightAt(path, fx, fz),
          z: fz,
          rotY: rand() * Math.PI * 2,
          scale: patch.scale * (0.8 + rand() * 0.45),
        });
      }
    }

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

    add(far, makeInstanced(farTree, foliageMat, items.farTree, false, false));
    add(far, makeInstanced(bushLow, foliageMat, items.bush, false, false));

    group.add(near, far);
    bands.push({ center: path.pointAt((u0 + u1) * 0.5), near, far });
  }

  const lastCamera = new THREE.Vector3(Infinity, Infinity, Infinity);
  const update = (cameraPosition: THREE.Vector3) => {
    if (cameraPosition.distanceToSquared(lastCamera) < 1.44) return;
    lastCamera.copy(cameraPosition);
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
