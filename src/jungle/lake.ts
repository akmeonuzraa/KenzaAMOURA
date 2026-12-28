import * as THREE from "three";
import type { QualityPreset } from "./config";
import type { RoadPath } from "./path";
import { lakeInfo, terrainHeightAt } from "./terrain";

export interface LakeWorld {
  group: THREE.Group;
  update: (dt: number, elapsed: number) => void;
  dispose: () => void;
}

/** Small procedural normal map with soft concentric ripples for the pond surface. */
function makeWaterNormal(size: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");
  const image = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size - 0.5) * 2;
      const v = (y / size - 0.5) * 2;
      const r = Math.hypot(u, v);
      const wave = Math.cos(r * 48) * 0.22 + Math.sin(u * 22 + v * 17) * 0.12;
      const nx = u * wave;
      const ny = v * wave;
      const len = Math.hypot(nx, ny, 1);
      const i = (y * size + x) * 4;
      image.data[i] = ((nx / len) * 0.5 + 0.5) * 255;
      image.data[i + 1] = ((ny / len) * 0.5 + 0.5) * 255;
      image.data[i + 2] = ((1 / len) * 0.5 + 0.5) * 255;
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/** A small jungle pond with reeds, stones, lily pads and gently expanding ripples. */
export function createLake(path: RoadPath, preset: QualityPreset): LakeWorld {
  const group = new THREE.Group();
  const lake = lakeInfo(path);
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const track = <T extends THREE.BufferGeometry | THREE.Material | THREE.Texture>(item: T): T => {
    if (item instanceof THREE.BufferGeometry) geometries.push(item);
    else if (item instanceof THREE.Texture) textures.push(item);
    else materials.push(item);
    return item;
  };

  const waterNormal = track(makeWaterNormal(preset.textureSize));
  const waterMat = track(
    new THREE.MeshStandardMaterial({
      color: "#174a47",
      emissive: new THREE.Color("#0a2426"),
      emissiveIntensity: 0.35,
      normalMap: waterNormal,
      normalScale: new THREE.Vector2(0.35, 0.35),
      roughness: 0.14,
      metalness: 0.35,
      transparent: true,
      opacity: 0.93,
    }),
  );
  const waterGeo = track(new THREE.CircleGeometry(1, 44));
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.set(lake.x, lake.waterY, lake.z);
  water.scale.set(lake.rx * 0.99, lake.rz * 0.99, 1);
  water.receiveShadow = true;
  group.add(water);

  // Concentric rings that breathe across the water surface.
  const rippleGeo = track(new THREE.RingGeometry(0.88, 1, 40));
  const ripples: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number }[] = [];
  for (let i = 0; i < 3; i++) {
    const mat = track(
      new THREE.MeshBasicMaterial({
        color: "#a6e8d8",
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    const mesh = new THREE.Mesh(rippleGeo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(lake.x, lake.waterY + 0.015 + i * 0.002, lake.z);
    group.add(mesh);
    ripples.push({ mesh, mat, phase: i / 3 });
  }

  let seed = 50621;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const dummy = new THREE.Object3D();

  // Mossy shoreline stones.
  const stoneCount = preset.shadows ? 20 : 12;
  const stoneMat = track(new THREE.MeshStandardMaterial({ color: "#4a534a", roughness: 0.94 }));
  const stones = new THREE.InstancedMesh(track(new THREE.DodecahedronGeometry(0.32, 0)), stoneMat, stoneCount);
  stones.castShadow = preset.shadows;
  stones.receiveShadow = true;
  for (let i = 0; i < stoneCount; i++) {
    const a = (i / stoneCount) * Math.PI * 2 + (rand() - 0.5) * 0.25;
    const d = 1.02 + rand() * 0.24;
    const px = lake.x + Math.cos(a) * lake.rx * d;
    const pz = lake.z + Math.sin(a) * lake.rz * d;
    const s = 0.55 + rand() * 0.75;
    dummy.position.set(px, terrainHeightAt(path, px, pz) + 0.08 * s, pz);
    dummy.rotation.set(rand() * 0.4, rand() * Math.PI * 2, rand() * 0.4);
    dummy.scale.set(s * (0.9 + rand() * 0.5), s * 0.7, s * (0.9 + rand() * 0.5));
    dummy.updateMatrix();
    stones.setMatrixAt(i, dummy.matrix);
  }
  stones.instanceMatrix.needsUpdate = true;
  group.add(stones);

  // Tall reeds clustered around the bank.
  const reedCount = preset.shadows ? 54 : 28;
  const reedMat = track(new THREE.MeshStandardMaterial({ color: "#5f8a4b", roughness: 0.85 }));
  const reeds = new THREE.InstancedMesh(track(new THREE.CylinderGeometry(0.012, 0.032, 0.95, 5)), reedMat, reedCount);
  for (let i = 0; i < reedCount; i++) {
    const a = rand() * Math.PI * 2;
    const d = 0.98 + rand() * 0.25;
    const px = lake.x + Math.cos(a) * lake.rx * d;
    const pz = lake.z + Math.sin(a) * lake.rz * d;
    const s = 0.6 + rand() * 0.75;
    dummy.position.set(px, terrainHeightAt(path, px, pz) + 0.42 * s, pz);
    dummy.rotation.set((rand() - 0.5) * 0.25, rand() * Math.PI * 2, (rand() - 0.5) * 0.25);
    dummy.scale.set(1, s, 1);
    dummy.updateMatrix();
    reeds.setMatrixAt(i, dummy.matrix);
  }
  reeds.instanceMatrix.needsUpdate = true;
  group.add(reeds);

  // Floating lily pads and a few magenta blossoms that echo the portfolio accent.
  const padCount = preset.shadows ? 12 : 7;
  const padMat = track(
    new THREE.MeshStandardMaterial({ color: "#3f7a4a", roughness: 0.7, side: THREE.DoubleSide }),
  );
  const pads = new THREE.InstancedMesh(track(new THREE.CircleGeometry(0.22, 12)), padMat, padCount);
  const bloomMat = track(
    new THREE.MeshStandardMaterial({
      color: "#ffb3dc",
      emissive: new THREE.Color("#ff64b4"),
      emissiveIntensity: 0.35,
      roughness: 0.6,
      side: THREE.DoubleSide,
    }),
  );
  const blooms = new THREE.InstancedMesh(track(new THREE.CircleGeometry(0.065, 8)), bloomMat, 4);
  let bloomIdx = 0;
  for (let i = 0; i < padCount; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * 0.72;
    const px = lake.x + Math.cos(a) * lake.rx * d;
    const pz = lake.z + Math.sin(a) * lake.rz * d;
    const s = 0.7 + rand() * 0.7;
    dummy.position.set(px, lake.waterY + 0.025, pz);
    dummy.rotation.set(-Math.PI / 2, 0, rand() * Math.PI * 2);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    pads.setMatrixAt(i, dummy.matrix);
    if (i % 3 === 0 && bloomIdx < 4) {
      dummy.position.set(px, lake.waterY + 0.032, pz);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      blooms.setMatrixAt(bloomIdx++, dummy.matrix);
    }
  }
  pads.instanceMatrix.needsUpdate = true;
  blooms.instanceMatrix.needsUpdate = true;
  group.add(pads, blooms);

  const update = (_dt: number, elapsed: number) => {
    for (const ripple of ripples) {
      const phase = (elapsed * 0.22 + ripple.phase) % 1;
      const s = 0.2 + phase * 0.78;
      ripple.mesh.scale.set(lake.rx * s, lake.rz * s, 1);
      ripple.mat.opacity = Math.sin(phase * Math.PI) * 0.16;
    }
  };

  return {
    group,
    update,
    dispose: () => {
      for (const geo of geometries) geo.dispose();
      for (const mat of materials) mat.dispose();
      for (const tex of textures) tex.dispose();
    },
  };
}
