import * as THREE from "three";
import { projects, type Lang } from "../lib/content";
import { createAnimal, type AnimalKind } from "./animals";
import { JUNGLE_STOPS, type JungleStop, type QualityPreset } from "./config";
import type { RoadPath } from "./path";
import { terrainHeightAt } from "./terrain";

const ANIMAL_LABELS: Record<AnimalKind, { en: string; fr: string }> = {
  tiger: { en: "Tiger", fr: "Tigre" },
  gazelle: { en: "Gazelle", fr: "Gazelle" },
  fox: { en: "Fox", fr: "Renard" },
};

export interface StopsWorld {
  group: THREE.Group;
  clickables: THREE.Object3D[];
  update: (cameraPosition: THREE.Vector3, dt: number, elapsed: number) => void;
  dispose: () => void;
}

/** Canvas sign with a dark board, glowing magenta frame and lit project title. */
function makeSignTexture(
  stop: JungleStop,
  title: string,
  lang: Lang,
  index: number,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 224;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");

  ctx.fillStyle = "#171119";
  ctx.fillRect(0, 0, 512, 224);

  // Subtle warm wood grain.
  for (let y = 0; y < 224; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? "rgba(255,200,160,0.025)" : "rgba(0,0,0,0.06)";
    ctx.fillRect(0, y, 512, 1.5);
  }

  ctx.strokeStyle = "#ff64b4";
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 488, 200);
  ctx.strokeStyle = "rgba(255,154,208,0.35)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(20, 20, 472, 184);

  ctx.fillStyle = "#ff9ad0";
  ctx.font = '600 17px "JetBrains Mono Variable", ui-monospace, monospace';
  ctx.fillText(
    `${String(index + 1).padStart(2, "0")} / 03  ·  ${ANIMAL_LABELS[stop.animal][lang].toUpperCase()}`,
    36,
    54,
  );

  ctx.fillStyle = "#fff5fb";
  ctx.font = '700 40px "Inter Variable", system-ui, sans-serif';
  const maxWidth = 440;
  let display = title;
  while (ctx.measureText(display).width > maxWidth && display.length > 4) {
    display = display.slice(0, -2) + "…";
  }
  ctx.fillText(display, 36, 126);

  ctx.fillStyle = "#ffb8dc";
  ctx.font = '500 16px "JetBrains Mono Variable", ui-monospace, monospace';
  ctx.fillText(lang === "fr" ? "VOIR LE PROJET  ↗" : "VIEW PROJECT  ↗", 36, 172);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function tagClickable(objects: THREE.Object3D[], projectId: string) {
  for (const obj of objects) obj.userData.projectId = projectId;
}

export function createStops(
  path: RoadPath,
  preset: QualityPreset,
  lang: Lang,
): StopsWorld {
  const group = new THREE.Group();
  const clickables: THREE.Object3D[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const animals: ReturnType<typeof createAnimal>[] = [];
  const lanterns: THREE.MeshStandardMaterial[] = [];

  const track = <T extends THREE.BufferGeometry | THREE.Material | THREE.Texture>(item: T): T => {
    if (item instanceof THREE.BufferGeometry) geometries.push(item);
    else if (item instanceof THREE.Texture) textures.push(item);
    else materials.push(item);
    return item;
  };

  const stone = track(new THREE.MeshStandardMaterial({ color: "#4b4a42", roughness: 0.92 }));
  const wood = track(new THREE.MeshStandardMaterial({ color: "#3b2b22", roughness: 0.88 }));
  const iron = track(new THREE.MeshStandardMaterial({ color: "#3a3430", roughness: 0.65, metalness: 0.55 }));
  const ringMat = track(
    new THREE.MeshBasicMaterial({
      color: "#ff64b4",
      transparent: true,
      opacity: 0.36,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );

  const plinthGeo = track(new THREE.CylinderGeometry(0.8, 1.0, 0.34, 12));
  const postGeo = track(new THREE.CylinderGeometry(0.09, 0.12, 2.25, 8));
  const ringGeo = track(new THREE.RingGeometry(1.2, 1.4, 32));
  const boardGeo = track(new THREE.BoxGeometry(2.05, 0.92, 0.12));
  const faceGeo = track(new THREE.PlaneGeometry(1.86, 0.78));
  const capGeo = track(new THREE.ConeGeometry(0.24, 0.22, 8));
  const glassGeo = track(new THREE.CylinderGeometry(0.13, 0.13, 0.26, 8));

  const center = new THREE.Vector3();
  const side = new THREE.Vector3();
  const tangent = new THREE.Vector3();

  JUNGLE_STOPS.forEach((stop, index) => {
    const project = projects.find((item) => item.id === stop.projectId);
    const title = project?.title ?? stop.projectId;
    path.pointAt(stop.u, center);
    path.sideAt(stop.u, side);
    path.tangentAt(stop.u, tangent);
    const sx = center.x + side.x * 4.0;
    const sz = center.z + side.z * 4.0;
    const signGround = terrainHeightAt(path, sx, sz);
    const signYaw = Math.atan2(center.x - sx, center.z - sz);

    const signGroup = new THREE.Group();
    signGroup.position.set(sx, signGround - 0.06, sz);
    signGroup.rotation.y = signYaw;

    const plinth = new THREE.Mesh(plinthGeo, stone);
    plinth.position.y = 0.16;
    plinth.castShadow = preset.shadows;
    plinth.receiveShadow = true;

    const post = new THREE.Mesh(postGeo, wood);
    post.position.y = 1.25;
    post.castShadow = preset.shadows;

    const halo = new THREE.Mesh(ringGeo, ringMat);
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.1;

    const board = new THREE.Mesh(boardGeo, wood);
    board.position.set(0, 2.02, 0.06);
    board.castShadow = preset.shadows;

    const signTex = track(makeSignTexture(stop, title, lang, index));
    const signFaceMat = track(
      new THREE.MeshStandardMaterial({
        map: signTex,
        emissiveMap: signTex,
        emissive: new THREE.Color("#ffffff"),
        emissiveIntensity: 1.05,
        roughness: 0.65,
        metalness: 0,
      }),
    );
    const face = new THREE.Mesh(faceGeo, signFaceMat);
    face.position.set(0, 2.02, 0.13);

    // Warm lantern above the sign board.
    const cap = new THREE.Mesh(capGeo, iron);
    cap.position.set(0, 2.72, 0);
    const lanternMat = track(
      new THREE.MeshStandardMaterial({
        color: "#ffdda8",
        emissive: new THREE.Color("#ffae5c"),
        emissiveIntensity: 1.8,
        roughness: 0.35,
      }),
    );
    lanterns.push(lanternMat);
    const glass = new THREE.Mesh(glassGeo, lanternMat);
    glass.position.set(0, 2.54, 0);

    signGroup.add(plinth, post, halo, board, face, cap, glass);
    if (preset.shadows) {
      const light = new THREE.PointLight(0xffb870, 2.2, 9, 2);
      light.position.set(0, 2.5, 0.35);
      signGroup.add(light);
    }
    group.add(signGroup);

    const signClickables = [board, face, plinth, post];
    tagClickable(signClickables, stop.projectId);
    clickables.push(...signClickables);

    // Animal across the clearing from the sign so neither occludes the other.
    const ax = center.x - side.x * 5.6 + tangent.x * 1.2;
    const az = center.z - side.z * 5.6 + tangent.z * 1.2;
    const animal = createAnimal(stop.animal, preset);
    animal.group.position.set(ax, terrainHeightAt(path, ax, az), az);
    animal.group.rotation.y = Math.atan2(center.x - ax, center.z - az);
    tagClickable(animal.clickables, stop.projectId);
    group.add(animal.group);
    clickables.push(...animal.clickables);
    animals.push(animal);
  });

  const update = (cameraPosition: THREE.Vector3, dt: number, elapsed: number) => {
    for (let i = 0; i < animals.length; i++) {
      animals[i].update(cameraPosition, dt, elapsed);
    }
    for (let i = 0; i < lanterns.length; i++) {
      lanterns[i].emissiveIntensity = 1.7 + Math.sin(elapsed * 5.3 + i * 2.1) * 0.16;
    }
  };

  return {
    group,
    clickables,
    update,
    dispose: () => {
      for (const animal of animals) animal.dispose();
      for (const geo of geometries) geo.dispose();
      for (const mat of materials) mat.dispose();
      for (const tex of textures) tex.dispose();
    },
  };
}

