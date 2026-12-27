import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { QualityPreset } from "./config";
import { clamp, lerp, smoothstep, valueNoise2D } from "./math";
import type { RoadPath } from "./path";
import { periodicFbm, periodicNoise, terrainHeightAt } from "./terrain";

const RUIN_SPOTS: readonly { u: number; side: 1 | -1; offset: number }[] = [
  { u: 0.31, side: 1, offset: 8.6 },
  { u: 0.63, side: -1, offset: 9.4 },
  { u: 0.91, side: 1, offset: 8.8 },
];

export interface Ruins {
  group: THREE.Group;
  dispose: () => void;
}

function textureFromCanvas(
  canvas: HTMLCanvasElement,
  isColor: boolean,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function normalFromHeight(heights: Float32Array, size: number, strength: number): THREE.CanvasTexture {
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
  return textureFromCanvas(canvas, false);
}

function grayscaleFromValues(values: Float32Array, size: number): THREE.CanvasTexture {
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
  return textureFromCanvas(canvas, false);
}

/** Staggered, moss-stained weathered bricks with mortar relief. */
function makeBrickMaps(size: number) {
  const heights = new Float32Array(size * size);
  const roughness = new Float32Array(size * size);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");
  const image = ctx.createImageData(size, size);

  const rows = 10;
  const cols = 5;
  const rowH = size / rows;
  const colW = size / cols;
  const mortar = Math.max(1.5, size * 0.012);

  for (let y = 0; y < size; y++) {
    const row = Math.floor(y / rowH);
    const localY = y - row * rowH;
    for (let x = 0; x < size; x++) {
      const shiftedX = (x + (row % 2) * colW * 0.5) % size;
      const col = Math.floor(shiftedX / colW);
      const localX = shiftedX - col * colW;
      const inMortar = localY < mortar || localX < mortar;
      const u = x / size;
      const v = y / size;
      const grime = periodicFbm(u, v, 701);
      const moss = smoothstep(0.5, 0.78, periodicFbm(u, v, 811)) * 0.65;
      const brickShade = valueNoise2D(col + row * 3, row, 919);
      const i = y * size + x;

      heights[i] = inMortar ? 0.18 : 0.7 + (grime - 0.5) * 0.22;
      roughness[i] = inMortar ? 0.98 : 0.82 + grime * 0.15;

      let r = lerp(96, 134, brickShade);
      let g = lerp(62, 84, brickShade);
      let b = lerp(50, 66, brickShade);
      r *= 0.78 + grime * 0.35;
      g *= 0.78 + grime * 0.35;
      b *= 0.78 + grime * 0.35;
      if (inMortar) {
        r = 72 + grime * 18;
        g = 70 + grime * 18;
        b = 62 + grime * 16;
      }
      r = lerp(r, 54, moss);
      g = lerp(g, 78, moss);
      b = lerp(b, 44, moss);

      image.data[i * 4] = clamp(r, 0, 255);
      image.data[i * 4 + 1] = clamp(g, 0, 255);
      image.data[i * 4 + 2] = clamp(b, 0, 255);
      image.data[i * 4 + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);

  return {
    map: textureFromCanvas(canvas, true),
    normalMap: normalFromHeight(heights, size, 2.4),
    roughnessMap: grayscaleFromValues(roughness, size),
  };
}

/** Corroded iron with orange-brown rust blooms. */
function makeRustMaps(size: number) {
  const heights = new Float32Array(size * size);
  const roughness = new Float32Array(size * size);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");
  const image = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const rust = smoothstep(0.38, 0.72, periodicFbm(u, v, 947));
      const grit = periodicNoise(u, v, 32, 1013);
      const i = y * size + x;
      heights[i] = grit * 0.5 + rust * 0.5;
      roughness[i] = lerp(0.52, 0.9, rust);
      image.data[i * 4] = clamp(lerp(58, 158, rust) + grit * 24, 0, 255);
      image.data[i * 4 + 1] = clamp(lerp(50, 82, rust) + grit * 16, 0, 255);
      image.data[i * 4 + 2] = clamp(lerp(48, 44, rust) + grit * 12, 0, 255);
      image.data[i * 4 + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);

  return {
    map: textureFromCanvas(canvas, true),
    normalMap: normalFromHeight(heights, size, 2.0),
    roughnessMap: grayscaleFromValues(roughness, size),
  };
}

/** World-scale brick UVs so blocks of different sizes share one tile density. */
function brickBlock(width: number, height: number, depth: number): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(width, height, depth);
  const uv = geo.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (uv.getX(i) * width) / 2.4, (uv.getY(i) * height) / 1.6);
  }
  return geo;
}

export function createRuins(path: RoadPath, preset: QualityPreset): Ruins {
  const brickGeos: THREE.BufferGeometry[] = [];
  const metalGeos: THREE.BufferGeometry[] = [];
  const placed = new THREE.Object3D();

  const addMetal = (
    local: THREE.Object3D,
    width: number,
    height: number,
    depth: number,
    x: number,
    y: number,
    z: number,
    rotZ = 0,
  ) => {
    const geo = new THREE.BoxGeometry(width, height, depth);
    placed.position.set(x, y, z);
    placed.rotation.set(0, 0, rotZ);
    placed.scale.setScalar(1);
    placed.updateMatrix();
    geo.applyMatrix4(local.matrix.clone().multiply(placed.matrix));
    metalGeos.push(geo);
  };

  const tangent = new THREE.Vector3();
  const side = new THREE.Vector3();
  const center = new THREE.Vector3();

  RUIN_SPOTS.forEach((spot, ruinIndex) => {
    path.pointAt(spot.u, center);
    path.sideAt(spot.u, side);
    path.tangentAt(spot.u, tangent);

    const x = center.x + side.x * spot.offset * spot.side;
    const z = center.z + side.z * spot.offset * spot.side;
    const ground = terrainHeightAt(path, x, z);
    const local = new THREE.Object3D();
    local.position.set(x, ground - 0.12, z);
    local.rotation.y = Math.atan2(tangent.x, tangent.z) + (ruinIndex % 2 ? 0.12 : -0.1);
    local.updateMatrix();

    // Broken back wall: descending courses toward the collapsed end.
    const heights = [2.65, 2.25, 1.55, 0.95];
    heights.forEach((h, i) => {
      const geo = brickBlock(1.12, h, 0.48);
      const p = new THREE.Object3D();
      p.position.set(-1.68 + i * 1.12, h / 2, -1.25);
      p.rotation.z = i === 3 ? -0.035 : 0;
      p.updateMatrix();
      geo.applyMatrix4(local.matrix.clone().multiply(p.matrix));
      brickGeos.push(geo);
    });

    // Perpendicular side wall with a jagged top.
    ([1.95, 1.35, 0.72] as const).forEach((h, i) => {
      const geo = brickBlock(0.46, h, 1.02);
      const p = new THREE.Object3D();
      p.position.set(-2.02, h / 2, -0.2 + i * 1.02);
      p.updateMatrix();
      geo.applyMatrix4(local.matrix.clone().multiply(p.matrix));
      brickGeos.push(geo);
    });

    // Low opposing stub.
    {
      const geo = brickBlock(0.46, 0.88, 1.6);
      const p = new THREE.Object3D();
      p.position.set(1.75, 0.44, 0.35);
      p.updateMatrix();
      geo.applyMatrix4(local.matrix.clone().multiply(p.matrix));
      brickGeos.push(geo);
    }

    // Fallen bricks around the base.
    for (let i = 0; i < 5; i++) {
      const a = i * 2.3 + ruinIndex;
      const geo = brickBlock(0.48, 0.2, 0.3);
      const p = new THREE.Object3D();
      p.position.set(Math.cos(a) * (1.4 + i * 0.32), 0.1, Math.sin(a) * (1.2 + i * 0.25) + 0.4);
      p.rotation.set(0.08 * (i % 2), a, 0.04 * (i % 3));
      p.updateMatrix();
      geo.applyMatrix4(local.matrix.clone().multiply(p.matrix));
      brickGeos.push(geo);
    }

    // Rusty iron gate frame with a leaning brace.
    addMetal(local, 0.09, 2.25, 0.09, 1.35, 1.12, -1.2, 0.05);
    addMetal(local, 0.09, 1.85, 0.09, 2.55, 0.92, -1.2, -0.07);
    addMetal(local, 2.2, 0.09, 0.09, 1.95, 1.85, -1.2, -0.02);
    addMetal(local, 0.07, 1.4, 0.07, 1.85, 0.72, -0.55, 0.42);
  });

  const brickMerged = mergeGeometries(brickGeos, false);
  const metalMerged = mergeGeometries(metalGeos, false);
  for (const geo of brickGeos) geo.dispose();
  for (const geo of metalGeos) geo.dispose();
  if (!brickMerged || !metalMerged) throw new Error("Failed to merge ruin geometry");

  const brickMaps = makeBrickMaps(preset.textureSize);
  const rustMaps = makeRustMaps(preset.textureSize);

  const brickMat = new THREE.MeshStandardMaterial({
    map: brickMaps.map,
    normalMap: brickMaps.normalMap,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: brickMaps.roughnessMap,
    roughness: 1,
    metalness: 0,
  });
  const rustMat = new THREE.MeshStandardMaterial({
    map: rustMaps.map,
    normalMap: rustMaps.normalMap,
    roughnessMap: rustMaps.roughnessMap,
    roughness: 1,
    metalness: 0.55,
  });

  const brickMesh = new THREE.Mesh(brickMerged, brickMat);
  brickMesh.castShadow = preset.shadows;
  brickMesh.receiveShadow = true;

  const metalMesh = new THREE.Mesh(metalMerged, rustMat);
  metalMesh.castShadow = preset.shadows;
  metalMesh.receiveShadow = true;

  const group = new THREE.Group();
  group.add(brickMesh, metalMesh);

  return {
    group,
    dispose: () => {
      brickMerged.dispose();
      metalMerged.dispose();
      brickMat.dispose();
      rustMat.dispose();
      brickMaps.map.dispose();
      brickMaps.normalMap.dispose();
      brickMaps.roughnessMap.dispose();
      rustMaps.map.dispose();
      rustMaps.normalMap.dispose();
      rustMaps.roughnessMap.dispose();
    },
  };
}
