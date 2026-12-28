import * as THREE from "three";
import { LAKE_SPEC, type QualityPreset } from "./config";
import { clamp, lerp, ridgedFbm, smoothstep, valueNoise2D } from "./math";
import type { RoadPath } from "./path";

const TERRAIN_WIDTH = 220;
const TERRAIN_DEPTH = 210;
const TERRAIN_CENTER_Z = -70;
export const ROAD_WIDTH = 4.6;

/** Seamless lattice noise for repeating procedural PBR maps. */
export function periodicNoise(u: number, v: number, freq: number, seed: number): number {
  const x = u * freq;
  const y = v * freq;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const wrap = (n: number) => ((n % freq) + freq) % freq;
  const a = valueNoise2D(wrap(ix), wrap(iy), seed);
  const b = valueNoise2D(wrap(ix + 1), wrap(iy), seed);
  const c = valueNoise2D(wrap(ix), wrap(iy + 1), seed);
  const d = valueNoise2D(wrap(ix + 1), wrap(iy + 1), seed);
  return lerp(lerp(a, b, sx), lerp(c, d, sx), sy);
}

export function periodicFbm(u: number, v: number, seed: number): number {
  return (
    periodicNoise(u, v, 4, seed) * 0.45 +
    periodicNoise(u, v, 8, seed + 31) * 0.28 +
    periodicNoise(u, v, 16, seed + 67) * 0.17 +
    periodicNoise(u, v, 32, seed + 103) * 0.1
  );
}

function canvasTexture(canvas: HTMLCanvasElement, isColor = false): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeNormalMap(heights: Float32Array, size: number, strength: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");
  const image = ctx.createImageData(size, size);
  const at = (x: number, y: number) => heights[((y + size) % size) * size + ((x + size) % size)];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (at(x - 1, y) - at(x + 1, y)) * strength;
      const ny = (at(x, y - 1) - at(x, y + 1)) * strength;
      const len = Math.hypot(nx, ny, 1);
      const i = (y * size + x) * 4;
      image.data[i] = ((nx / len) * 0.5 + 0.5) * 255;
      image.data[i + 1] = ((ny / len) * 0.5 + 0.5) * 255;
      image.data[i + 2] = ((1 / len) * 0.5 + 0.5) * 255;
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvasTexture(canvas);
}

function makeGrayscaleMap(values: Float32Array, size: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");
  const image = ctx.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const v = clamp(values[i], 0, 1) * 255;
    image.data[i * 4] = v;
    image.data[i * 4 + 1] = v;
    image.data[i * 4 + 2] = v;
    image.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  return canvasTexture(canvas);
}

interface PbrMaps {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

/** Forest floor: moss, leaf litter and damp soil — all generated in-browser. */
function makeTerrainMaps(size: number): PbrMaps {
  const heights = new Float32Array(size * size);
  const roughness = new Float32Array(size * size);
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = colorCanvas.height = size;
  const ctx = colorCanvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");
  const image = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const coarse = periodicFbm(u, v, 11);
      const grit = periodicNoise(u, v, 48, 211);
      const leaf = periodicNoise(u, v, 24, 307);
      const i = y * size + x;
      heights[i] = coarse * 0.6 + grit * 0.4;
      roughness[i] = 0.78 + coarse * 0.18;

      // Dark loam with flecks of olive moss and amber leaf litter.
      const moss = smoothstep(0.48, 0.72, coarse);
      const litter = smoothstep(0.68, 0.85, leaf) * 0.45;
      const r = lerp(lerp(48, 56, moss), 92, litter) + grit * 18;
      const g = lerp(lerp(43, 72, moss), 72, litter) + grit * 18;
      const b = lerp(lerp(36, 42, moss), 40, litter) + grit * 14;
      image.data[i * 4] = clamp(r, 0, 255);
      image.data[i * 4 + 1] = clamp(g, 0, 255);
      image.data[i * 4 + 2] = clamp(b, 0, 255);
      image.data[i * 4 + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);

  const map = canvasTexture(colorCanvas, true);
  map.repeat.set(26, 26);
  const normalMap = makeNormalMap(heights, size, 2.6);
  normalMap.repeat.set(26, 26);
  const roughnessMap = makeGrayscaleMap(roughness, size);
  roughnessMap.repeat.set(26, 26);
  return { map, normalMap, roughnessMap };
}

/** Wet compacted road with pebbles and shallow reflective puddles. */
function makeRoadMaps(size: number): PbrMaps {
  const heights = new Float32Array(size * size);
  const roughness = new Float32Array(size * size);
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = colorCanvas.height = size;
  const ctx = colorCanvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");
  const image = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const grit = periodicFbm(u, v, 401);
      const pebbles = periodicNoise(u, v, 40, 509);
      const puddle = smoothstep(0.52, 0.68, periodicFbm(u, v, 613));
      const i = y * size + x;
      heights[i] = (grit * 0.5 + pebbles * 0.5) * (1 - puddle * 0.85);
      roughness[i] = lerp(0.62 + grit * 0.2, 0.16, puddle);

      const base = lerp(48, 30, puddle) + pebbles * 20;
      image.data[i * 4] = clamp(base * 0.96, 0, 255);
      image.data[i * 4 + 1] = clamp(base * 1.02, 0, 255);
      image.data[i * 4 + 2] = clamp(base * 0.92, 0, 255);
      image.data[i * 4 + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);

  return {
    map: canvasTexture(colorCanvas, true),
    normalMap: makeNormalMap(heights, size, 3.2),
    roughnessMap: makeGrayscaleMap(roughness, size),
  };
}

function rawTerrainHeightAt(path: RoadPath, x: number, z: number): number {
  const near = path.nearest(x, z);
  const ridge = ridgedFbm(x * 0.022, z * 0.022, 41, 5);
  const detail = (valueNoise2D(x * 0.15, z * 0.15, 83) - 0.5) * 0.7;
  const hill = 1.4 + ridge * 12.5 + detail;
  const blend = smoothstep(3.4, 12, near.distance);
  const bank = Math.exp(-(((near.distance - 5.4) / 2.4) ** 2)) * 0.45 * blend;
  return near.elevation - 0.08 + (hill - near.elevation) * blend + bank;
}

export interface LakeInfo {
  x: number;
  z: number;
  rx: number;
  rz: number;
  waterY: number;
}

const lakeCache = new WeakMap<RoadPath, LakeInfo>();

/** Centre, footprint and water level of the carved pond at the elephant stop. */
export function lakeInfo(path: RoadPath): LakeInfo {
  const cached = lakeCache.get(path);
  if (cached) return cached;
  const center = path.pointAt(LAKE_SPEC.u);
  const side = path.sideAt(LAKE_SPEC.u);
  const x = center.x + side.x * LAKE_SPEC.offset * LAKE_SPEC.side;
  const z = center.z + side.z * LAKE_SPEC.offset * LAKE_SPEC.side;
  // Waterline sits just above the lowest point of the surrounding bank.
  let lowestBank = Infinity;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    lowestBank = Math.min(
      lowestBank,
      rawTerrainHeightAt(path, x + Math.cos(a) * LAKE_SPEC.rx * 1.35, z + Math.sin(a) * LAKE_SPEC.rz * 1.35),
    );
  }
  const info: LakeInfo = {
    x,
    z,
    rx: LAKE_SPEC.rx,
    rz: LAKE_SPEC.rz,
    waterY: lowestBank + 0.22,
  };
  lakeCache.set(path, info);
  return info;
}

/** Exact terrain height used by both the ground mesh and world dressing. */
export function terrainHeightAt(path: RoadPath, x: number, z: number): number {
  const raw = rawTerrainHeightAt(path, x, z);
  const lake = lakeInfo(path);
  const dx = (x - lake.x) / lake.rx;
  const dz = (z - lake.z) / lake.rz;
  const d = Math.hypot(dx, dz);
  if (d >= 1.65) return raw;

  // Smooth basin below the waterline with a low muddy rim so the pond never spills onto the road.
  const floor = lake.waterY - 0.42 + Math.min(1, d * d) * 0.28;
  const inside = Math.min(raw, floor);
  const outside = Math.max(raw, lake.waterY + 0.18);
  const shore = lerp(inside, outside, smoothstep(0.88, 1.12, d));
  return lerp(shore, raw, smoothstep(1.12, 1.65, d));
}

export interface JungleWorld {
  group: THREE.Group;
  terrain: THREE.Mesh;
  road: THREE.Mesh;
  roadMaterial: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createWorld(path: RoadPath, preset: QualityPreset): JungleWorld {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // ---- Ridged fractal terrain ---------------------------------------
  const seg = preset.terrainSegments;
  const terrainGeo = track(new THREE.PlaneGeometry(TERRAIN_WIDTH, TERRAIN_DEPTH, seg, seg));
  terrainGeo.rotateX(-Math.PI / 2);
  terrainGeo.translate(0, 0, TERRAIN_CENTER_Z);

  const position = terrainGeo.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < position.count; i++) {
    position.setY(i, terrainHeightAt(path, position.getX(i), position.getZ(i)));
  }
  position.needsUpdate = true;
  terrainGeo.computeVertexNormals();

  // Natural, varied greens driven by patches, elevation and slope.
  const normals = terrainGeo.getAttribute("normal") as THREE.BufferAttribute;
  const colors = new Float32Array(position.count * 3);
  const deep = new THREE.Color("#193324");
  const moss = new THREE.Color("#274a2e");
  const fern = new THREE.Color("#3a6739");
  const olive = new THREE.Color("#5b7d42");
  const rock = new THREE.Color("#4a463c");
  const soil = new THREE.Color("#38332a");
  const c = new THREE.Color();

  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    const z = position.getZ(i);
    const near = path.nearest(x, z);
    const patch = valueNoise2D(x * 0.055, z * 0.055, 7);
    const sun = ridgedFbm(x * 0.012 + 5, z * 0.012 - 3, 19, 3);
    const slope = 1 - normals.getY(i);

    c.copy(deep).lerp(moss, clamp(patch * 1.25, 0, 1));
    c.lerp(fern, clamp(sun * 0.85, 0, 1) * 0.55);
    c.lerp(olive, clamp((y - 3) / 10, 0, 1) * 0.4);
    if (slope > 0.12) c.lerp(rock, clamp((slope - 0.12) * 2.2, 0, 0.7));
    c.lerp(soil, (1 - smoothstep(2.6, 6.4, near.distance)) * 0.85);

    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  terrainGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const terrainMaps = makeTerrainMaps(preset.textureSize);
  track(terrainMaps.map);
  track(terrainMaps.normalMap);
  track(terrainMaps.roughnessMap);

  const terrainMat = track(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: terrainMaps.map,
      normalMap: terrainMaps.normalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: terrainMaps.roughnessMap,
      roughness: 1,
      metalness: 0,
    }),
  );
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.receiveShadow = true;
  group.add(terrain);

  // ---- Winding wet road ribbon --------------------------------------
  const rows = preset.roadSegments;
  const cols = 4;
  const vertsPerRow = cols + 1;
  const roadPositions = new Float32Array((rows + 1) * vertsPerRow * 3);
  const roadUvs = new Float32Array((rows + 1) * vertsPerRow * 2);
  const roadIndices: number[] = [];
  const center = new THREE.Vector3();
  const side = new THREE.Vector3();

  for (let r = 0; r <= rows; r++) {
    const u = 0.004 + (r / rows) * 0.992;
    path.pointAt(u, center);
    path.sideAt(u, side);
    for (let col = 0; col <= cols; col++) {
      const f = col / cols;
      const across = (f - 0.5) * ROAD_WIDTH;
      const crown = (1 - Math.abs(f * 2 - 1)) * 0.045;
      const idx = r * vertsPerRow + col;
      roadPositions[idx * 3] = center.x + side.x * across;
      roadPositions[idx * 3 + 1] = center.y + 0.05 + crown;
      roadPositions[idx * 3 + 2] = center.z + side.z * across;
      roadUvs[idx * 2] = f;
      roadUvs[idx * 2 + 1] = u * 34;
    }
    if (r < rows) {
      for (let col = 0; col < cols; col++) {
        const a = r * vertsPerRow + col;
        const b = a + 1;
        const d = (r + 1) * vertsPerRow + col;
        const e = d + 1;
        roadIndices.push(a, b, d, b, e, d);
      }
    }
  }

  const roadGeo = track(new THREE.BufferGeometry());
  roadGeo.setAttribute("position", new THREE.BufferAttribute(roadPositions, 3));
  roadGeo.setAttribute("uv", new THREE.BufferAttribute(roadUvs, 2));
  roadGeo.setIndex(roadIndices);
  roadGeo.computeVertexNormals();

  const roadMaps = makeRoadMaps(preset.textureSize);
  track(roadMaps.map);
  track(roadMaps.normalMap);
  track(roadMaps.roughnessMap);
  const roadMat = track(
    new THREE.MeshStandardMaterial({
      map: roadMaps.map,
      normalMap: roadMaps.normalMap,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughnessMap: roadMaps.roughnessMap,
      roughness: 1,
      metalness: 0.08,
    }),
  );
  const road = new THREE.Mesh(roadGeo, roadMat);
  road.receiveShadow = true;
  group.add(road);

  return {
    group,
    terrain,
    road,
    roadMaterial: roadMat,
    dispose: () => {
      for (const item of disposables) item.dispose();
    },
  };
}
