import * as THREE from "three";
import { type QualityPreset } from "./config";
import { periodicFbm } from "./terrain";
import type { RoadPath } from "./path";

export interface AtmosphereWorld {
  group: THREE.Group;
  update: (cameraPosition: THREE.Vector3, elapsed: number) => void;
  setRayOpacity: (opacity: number) => void;
  dispose: () => void;
}

/** Soft RGBA cloud puff texture generated from seamless procedural noise. */
function makeCloudTexture(size: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");
  const image = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const n = periodicFbm(u, v, 907);
      const dx = (u - 0.5) * 2;
      const dy = (v - 0.5) * 2;
      const radial = Math.max(0, 1 - Math.hypot(dx, dy));
      const alpha = Math.pow(radial, 1.7) * Math.max(0, (n - 0.28) * 2.2);
      const i = (y * size + x) * 4;
      image.data[i] = 226;
      image.data[i + 1] = 240;
      image.data[i + 2] = 228;
      image.data[i + 3] = Math.min(255, Math.round(alpha * 255));
    }
  }
  ctx.putImageData(image, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Volumetric-looking sun shafts and drifting canopy cloud layers. */
export function createAtmosphere(path: RoadPath, preset: QualityPreset, rayOpacity: number): AtmosphereWorld {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const track = <T extends THREE.BufferGeometry | THREE.Material | THREE.Texture>(item: T): T => {
    if (item instanceof THREE.BufferGeometry) geometries.push(item);
    else if (item instanceof THREE.Texture) textures.push(item);
    else materials.push(item);
    return item;
  };

  // ---- Drifting volumetric cloud canopy ------------------------------
  const cloudGroup = new THREE.Group();
  group.add(cloudGroup);
  const cloudTex = track(makeCloudTexture(Math.min(preset.textureSize, 128)));
  const cloudMat = track(
    new THREE.MeshBasicMaterial({
      map: cloudTex,
      transparent: true,
      opacity: 0.19,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false,
    }),
  );
  const cloudGeo = track(new THREE.PlaneGeometry(42, 28));
  const cloudCount = preset.shadows ? 5 : 2;
  const clouds: { mesh: THREE.Mesh; baseX: number }[] = [];
  for (let i = 0; i < cloudCount; i++) {
    const cloud = new THREE.Mesh(cloudGeo, cloudMat);
    cloud.rotation.x = -Math.PI / 2;
    cloud.rotation.z = i * 0.9;
    const baseX = (i - 2) * 14;
    cloud.position.set(baseX, 24 + i * 1.4, -i * 16);
    cloud.renderOrder = -1;
    cloudGroup.add(cloud);
    clouds.push({ mesh: cloud, baseX });
  }

  // ---- God rays through the canopy (High quality) --------------------
  let rays: THREE.InstancedMesh | null = null;
  let rayMat: THREE.ShaderMaterial | null = null;
  if (preset.shadows) {
    const rayGeo = track(new THREE.CylinderGeometry(0.4, 2.8, 26, 10, 1, true));
    rayMat = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color("#ffe6bd") },
          uOpacity: { value: rayOpacity },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          varying vec3 vNormalView;
          varying vec3 vViewDir;
          varying float vPhase;
          void main() {
            vUv = uv;
            vPhase = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.21;
            vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
            vNormalView = normalize(normalMatrix * mat3(instanceMatrix) * normal);
            vViewDir = -mv.xyz;
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform vec3 uColor;
          uniform float uOpacity;
          varying vec2 vUv;
          varying vec3 vNormalView;
          varying vec3 vViewDir;
          varying float vPhase;
          void main() {
            float edge = pow(1.0 - abs(dot(normalize(vNormalView), normalize(vViewDir))), 1.2);
            float vertical = smoothstep(0.0, 0.22, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y));
            float shimmer = 0.82 + 0.18 * sin(uTime * 0.7 + vPhase);
            gl_FragColor = vec4(uColor, edge * vertical * uOpacity * shimmer);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false,
      }),
    );
    const raySpots = [0.11, 0.22, 0.33, 0.47, 0.58, 0.71, 0.84, 0.95];
    rays = new THREE.InstancedMesh(rayGeo, rayMat, raySpots.length);
    const dummy = new THREE.Object3D();
    const center = new THREE.Vector3();
    const side = new THREE.Vector3();
    raySpots.forEach((u, i) => {
      path.pointAt(u, center);
      path.sideAt(u, side);
      const offset = (i % 2 === 0 ? 1 : -1) * (2.4 + (i % 3) * 1.6);
      dummy.position.set(center.x + side.x * offset, center.y + 10.5, center.z + side.z * offset);
      dummy.rotation.set(0.16, 0, -0.28); // angled toward the sun
      dummy.scale.set(0.9 + (i % 3) * 0.25, 1, 0.9 + (i % 2) * 0.2);
      dummy.updateMatrix();
      rays!.setMatrixAt(i, dummy.matrix);
    });
    rays.instanceMatrix.needsUpdate = true;
    rays.frustumCulled = false;
    group.add(rays);
  }

  const update = (cameraPosition: THREE.Vector3, elapsed: number) => {
    // Cloud deck follows the camera so the sky never runs out overhead.
    cloudGroup.position.set(cameraPosition.x, 0, cameraPosition.z);
    clouds.forEach(({ mesh, baseX }, i) => {
      mesh.position.x = baseX + Math.sin(elapsed * 0.12 + i) * 3;
    });
    if (rayMat) rayMat.uniforms.uTime.value = elapsed;
  };

  return {
    group,
    update,
    setRayOpacity: (opacity: number) => {
      if (rayMat) rayMat.uniforms.uOpacity.value = opacity;
    },
    dispose: () => {
      for (const geo of geometries) geo.dispose();
      for (const mat of materials) mat.dispose();
      for (const tex of textures) tex.dispose();
    },
  };
}
