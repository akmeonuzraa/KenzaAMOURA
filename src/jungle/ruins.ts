import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { QualityPreset } from "./config";
import { clamp, lerp, smoothstep, valueNoise2D } from "./math";
import type { RoadPath } from "./path";
import { periodicFbm, periodicNoise, terrainHeightAt } from "./terrain";

const RUIN_SPOTS: readonly {
  u: number;
  side: 1 | -1;
  offset: number;
  scale: number;
  variant: "gate" | "tower";
}[] = [
  { u: 0.24, side: 1, offset: 7.8, scale: 0.92, variant: "gate" },
  { u: 0.46, side: -1, offset: 11.2, scale: 1.15, variant: "tower" },
  { u: 0.68, side: 1, offset: 9.0, scale: 1.0, variant: "gate" },
  { u: 0.88, side: -1, offset: 12.4, scale: 0.85, variant: "tower" },
];

export interface Ruins {
  group: THREE.Group;
  dispose: () => void;
}

function textureFromCanvas(canvas: HTMLCanvasElement, isColor: boolean): THREE.CanvasTexture {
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

/** Staggered, moss-stained weathered bricks with recessed mortar. */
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
      const moss = smoothstep(0.48, 0.75, periodicFbm(u, v, 811)) * 0.68;
      const brickShade = valueNoise2D(col + row * 3, row, 919);
      const i = y * size + x;

      heights[i] = inMortar ? 0.16 : 0.72 + (grime - 0.5) * 0.24;
      roughness[i] = inMortar ? 0.98 : 0.8 + grime * 0.16;

      let r = lerp(112, 156, brickShade) * (0.78 + grime * 0.34);
      let g = lerp(68, 94, brickShade) * (0.78 + grime * 0.34);
      let b = lerp(52, 72, brickShade) * (0.78 + grime * 0.34);
      if (inMortar) {
        r = 66 + grime * 20;
        g = 66 + grime * 20;
        b = 58 + grime * 18;
      }
      r = lerp(r, 50, moss);
      g = lerp(g, 82, moss);
      b = lerp(b, 42, moss);

      image.data[i * 4] = clamp(r, 0, 255);
      image.data[i * 4 + 1] = clamp(g, 0, 255);
      image.data[i * 4 + 2] = clamp(b, 0, 255);
      image.data[i * 4 + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);

  return {
    map: textureFromCanvas(canvas, true),
    normalMap: normalFromHeight(heights, size, 2.6),
    roughnessMap: grayscaleFromValues(roughness, size),
  };
}

/** Corroded iron with bright orange oxidation and dark pitted steel. */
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
      const rust = smoothstep(0.34, 0.68, periodicFbm(u, v, 947));
      const fresh = smoothstep(0.72, 0.88, periodicFbm(u, v, 1021));
      const grit = periodicNoise(u, v, 32, 1013);
      const i = y * size + x;
      heights[i] = grit * 0.45 + rust * 0.55;
      roughness[i] = clamp(lerp(0.48, 0.92, rust) - fresh * 0.12, 0, 1);
      image.data[i * 4] = clamp(lerp(52, 178, rust) * (1 - fresh * 0.3) + grit * 20, 0, 255);
      image.data[i * 4 + 1] = clamp(lerp(46, 88, rust) + grit * 14, 0, 255);
      image.data[i * 4 + 2] = clamp(lerp(46, 42, rust) + grit * 10, 0, 255);
      image.data[i * 4 + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);

  return {
    map: textureFromCanvas(canvas, true),
    normalMap: normalFromHeight(heights, size, 2.2),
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
  const brickBases: number[] = [];
  const metalGeos: THREE.BufferGeometry[] = [];
  const scratch = new THREE.Object3D();

  const pushBrick = (
    local: THREE.Object3D,
    geo: THREE.BufferGeometry,
    baseY: number,
    lx: number,
    ly: number,
    lz: number,
    rotX = 0,
    rotZ = 0,
  ) => {
    scratch.position.set(lx, ly, lz);
    scratch.rotation.set(rotX, 0, rotZ);
    scratch.scale.setScalar(1);
    scratch.updateMatrix();
    geo.applyMatrix4(local.matrix.clone().multiply(scratch.matrix));
    brickGeos.push(geo);
    brickBases.push(baseY);
  };

  const pushMetal = (
    local: THREE.Object3D,
    width: number,
    height: number,
    depth: number,
    lx: number,
    ly: number,
    lz: number,
    rotZ = 0,
  ) => {
    const geo = new THREE.BoxGeometry(width, height, depth);
    scratch.position.set(lx, ly, lz);
    scratch.rotation.set(0, 0, rotZ);
    scratch.scale.setScalar(1);
    scratch.updateMatrix();
    geo.applyMatrix4(local.matrix.clone().multiply(scratch.matrix));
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
    local.position.set(x, ground - 0.12 * spot.scale, z);
    local.rotation.y = Math.atan2(tangent.x, tangent.z) + (ruinIndex % 2 ? 0.16 : -0.12);
    local.scale.setScalar(spot.scale);
    local.updateMatrix();

    if (spot.variant === "gate") {
      // Broken back wall with descending courses.
      const heights = ruinIndex === 0 ? [2.45, 2.05, 1.5, 0.8] : [1.6, 2.5, 2.15, 1.05];
      heights.forEach((h, i) => {
        pushBrick(local, brickBlock(1.12, h, 0.48), ground, -1.68 + i * 1.12, h / 2, -1.25, 0, i === 3 ? -0.035 : 0);
      });
      // Perpendicular side wall with a jagged top.
      ([1.9, 1.3, 0.68] as const).forEach((h, i) => {
        pushBrick(local, brickBlock(0.46, h, 1.02), ground, -2.02, h / 2, -0.2 + i * 1.02);
      });
      pushBrick(local, brickBlock(0.46, 0.85, 1.6), ground, 1.75, 0.425, 0.35);

      // Rusty gate frame with a leaning diagonal brace.
      pushMetal(local, 0.09, 2.25, 0.09, 1.35, 1.12, -1.2, 0.05);
      pushMetal(local, 0.09, 1.85, 0.09, 2.55, 0.92, -1.2, -0.07);
      pushMetal(local, 2.2, 0.09, 0.09, 1.95, 1.85, -1.2, -0.02);
      pushMetal(local, 0.07, 1.4, 0.07, 1.85, 0.72, -0.55, 0.42);
    } else {
      // Taller corner pillar + two low connecting walls (watchtower stub).
      pushBrick(local, brickBlock(1.0, 3.1, 1.0), ground, -1.6, 1.55, -1.3);
      pushBrick(local, brickBlock(0.48, 1.55, 2.6), ground, -1.6, 0.775, 0.5);
      ([1.25, 0.9, 0.55] as const).forEach((h, i) => {
        pushBrick(local, brickBlock(1.05, h, 0.46), ground, -0.55 + i * 1.05, h / 2, -1.3);
      });
      // Broken lintel fragment resting against the pillar.
      pushBrick(local, brickBlock(1.4, 0.32, 0.52), ground, 0.35, 0.18, -0.55, 0, -0.18);

      // Rusty ladder brackets climbing the pillar.
      pushMetal(local, 0.07, 2.6, 0.07, -0.95, 1.35, -1.3, 0.03);
      pushMetal(local, 0.07, 2.6, 0.07, -0.45, 1.35, -1.3, -0.03);
      for (let r = 0; r < 4; r++) {
        pushMetal(local, 0.55, 0.06, 0.06, -0.7, 0.55 + r * 0.55, -1.3, 0.02 * r);
      }
    }

    // Fallen bricks scattered around the base.
    for (let i = 0; i < 6; i++) {
      const a = i * 2.15 + ruinIndex * 1.3;
      pushBrick(
        local,
        brickBlock(0.48, 0.2, 0.3),
        ground,
        Math.cos(a) * (1.3 + i * 0.28),
        0.1,
        Math.sin(a) * (1.15 + i * 0.22) + 0.4,
        0.08 * (i % 2),
        0.04 * (i % 3),
      );
    }
  });

  const brickMerged = mergeGeometries(brickGeos, false);
  const metalMerged = mergeGeometries(metalGeos, false);
  if (!brickMerged || !metalMerged) throw new Error("Failed to merge ruin geometry");

  // Damp mossy darkening near the ground, subtle sun-bleaching higher up.
  const brickColors = new Float32Array(brickMerged.getAttribute("position").count * 3);
  let vertexOffset = 0;
  for (let g = 0; g < brickGeos.length; g++) {
    const pos = brickGeos[g].getAttribute("position");
    const base = brickBases[g];
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const h = pos.getY(i) - base;
      const damp = clamp(1 - h / 1.15, 0, 1);
      const sun = clamp(h / 3.4, 0, 1);
      c.setRGB(1 - damp * 0.26 + sun * 0.08, 1 - damp * 0.1 + sun * 0.08, 1 - damp * 0.28 + sun * 0.06);
      brickColors[(vertexOffset + i) * 3] = c.r;
      brickColors[(vertexOffset + i) * 3 + 1] = c.g;
      brickColors[(vertexOffset + i) * 3 + 2] = c.b;
    }
    vertexOffset += pos.count;
  }
  brickMerged.setAttribute("color", new THREE.BufferAttribute(brickColors, 3));

  for (const geo of brickGeos) geo.dispose();
  for (const geo of metalGeos) geo.dispose();

  const brickMaps = makeBrickMaps(preset.textureSize);
  const rustMaps = makeRustMaps(preset.textureSize);

  const brickMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: brickMaps.map,
    normalMap: brickMaps.normalMap,
    normalScale: new THREE.Vector2(0.8, 0.8),
    roughnessMap: brickMaps.roughnessMap,
    roughness: 1,
    metalness: 0,
  });
  const rustMat = new THREE.MeshStandardMaterial({
    map: rustMaps.map,
    normalMap: rustMaps.normalMap,
    roughnessMap: rustMaps.roughnessMap,
    roughness: 1,
    metalness: 0.45,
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
