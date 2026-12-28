import * as THREE from "three";
import { projects, type Lang } from "../lib/content";
import { createAnimal, type Animal, type AnimalKind } from "./animals";
import { JUNGLE_STOPS, LAKE_SPEC, type JungleStop, type QualityPreset, type StopAnimal } from "./config";
import { createLake, type LakeWorld } from "./lake";
import type { RoadPath } from "./path";
import { lakeInfo, terrainHeightAt } from "./terrain";

const ANIMAL_LABELS: Record<StopAnimal, { en: string; fr: string }> = {
  tiger: { en: "Tiger", fr: "Tigre" },
  gazelle: { en: "Gazelle", fr: "Gazelle" },
  fox: { en: "Fox", fr: "Renard" },
  elephant: { en: "Elephant", fr: "Éléphant" },
};

/** Non-project wildlife placed along the path for atmosphere. */
const AMBIENT_ANIMALS: readonly {
  u: number;
  side: 1 | -1;
  offset: number;
  kind: Exclude<AnimalKind, StopAnimal>;
  scale: number;
}[] = [
  { u: 0.28, side: -1, offset: 3.6, kind: "deer", scale: 0.95 },
  { u: 0.305, side: 1, offset: 3.9, kind: "deer", scale: 0.72 },
  { u: 0.51, side: 1, offset: 3.5, kind: "owl", scale: 0.9 },
  { u: 0.74, side: -1, offset: 3.7, kind: "deer", scale: 0.85 },
  { u: 0.79, side: 1, offset: 3.6, kind: "turtle", scale: 0.95 },
  { u: 0.94, side: 1, offset: 3.4, kind: "turtle", scale: 0.85 },
];

export interface StopsWorld {
  group: THREE.Group;
  clickables: THREE.Object3D[];
  focusProject: (projectId: string | null) => void;
  setHovered: (projectId: string | null) => void;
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

  ctx.fillStyle = "#120d14";
  ctx.fillRect(0, 0, 512, 224);

  // Subtle warm wood grain.
  for (let y = 0; y < 224; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? "rgba(255,200,160,0.03)" : "rgba(0,0,0,0.08)";
    ctx.fillRect(0, y, 512, 1.5);
  }

  // Emissive magenta border + inner glow line.
  ctx.shadowColor = "#ff64b4";
  ctx.shadowBlur = 14;
  ctx.strokeStyle = "#ff64b4";
  ctx.lineWidth = 5;
  ctx.strokeRect(12, 12, 488, 200);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(255,180,220,0.5)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(22, 22, 468, 180);

  ctx.fillStyle = "#ff9ad0";
  ctx.font = '600 18px "JetBrains Mono Variable", ui-monospace, monospace';
  ctx.fillText(
    `${String(index + 1).padStart(2, "0")} / ${String(JUNGLE_STOPS.length).padStart(2, "0")}  ·  ${ANIMAL_LABELS[stop.animal][lang].toUpperCase()}`,
    38,
    56,
  );

  ctx.fillStyle = "#fff8fc";
  ctx.font = '700 44px "Inter Variable", system-ui, sans-serif';
  const maxWidth = 436;
  let display = title;
  while (ctx.measureText(display).width > maxWidth && display.length > 4) {
    display = display.slice(0, -2) + "…";
  }
  ctx.shadowColor = "rgba(255,120,195,0.45)";
  ctx.shadowBlur = 10;
  ctx.fillText(display, 38, 128);
  ctx.shadowBlur = 0;

  ctx.fillStyle = "#ffc2e0";
  ctx.font = '600 17px "JetBrains Mono Variable", ui-monospace, monospace';
  ctx.fillText(lang === "fr" ? "VOIR LA VIDÉO & LE PROJET  ↗" : "WATCH VIDEO & PROJECT  ↗", 38, 178);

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
  const animals: { animal: Animal; projectId: string | null; haloMat?: THREE.MeshBasicMaterial }[] = [];
  const lanterns: THREE.MeshStandardMaterial[] = [];
  const lake: LakeWorld = createLake(path, preset);
  group.add(lake.group);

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
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );

  const plinthGeo = track(new THREE.CylinderGeometry(0.8, 1.0, 0.34, 12));
  const postGeo = track(new THREE.CylinderGeometry(0.09, 0.12, 2.25, 8));
  const ringGeo = track(new THREE.RingGeometry(1.2, 1.4, 32));
  const animalRingGeo = track(new THREE.RingGeometry(0.95, 1.12, 28));
  const boardGeo = track(new THREE.BoxGeometry(2.15, 0.98, 0.14));
  const faceGeo = track(new THREE.PlaneGeometry(1.94, 0.82));
  const capGeo = track(new THREE.ConeGeometry(0.26, 0.24, 8));
  const glassGeo = track(new THREE.CylinderGeometry(0.14, 0.14, 0.28, 8));

  const center = new THREE.Vector3();
  const side = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const pond = lakeInfo(path);

  const addHalo = (animal: Animal, opacity: number, scale = 1): THREE.MeshBasicMaterial => {
    const haloMat = track(
      new THREE.MeshBasicMaterial({
        color: "#ff64b4",
        transparent: true,
        opacity,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    const halo = new THREE.Mesh(animalRingGeo, haloMat);
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.05;
    halo.scale.setScalar(scale);
    animal.group.add(halo);
    return haloMat;
  };

  JUNGLE_STOPS.forEach((stop, index) => {
    const project = projects.find((item) => item.id === stop.projectId);
    path.pointAt(stop.u, center);
    path.sideAt(stop.u, side);
    path.tangentAt(stop.u, tangent);

    if (stop.lake) {
      // No sign here: a small pond with the elephant and its family beside it.
      // The elephant itself is the clickable target that opens the video card.
      const place = (u: number, offset: number, scale: number, isMain: boolean) => {
        path.pointAt(u, center);
        path.sideAt(u, side);
        const ax = center.x + side.x * offset * LAKE_SPEC.side;
        const az = center.z + side.z * offset * LAKE_SPEC.side;
        const animal = createAnimal("elephant", preset);
        animal.group.scale.setScalar(scale);
        animal.group.position.set(ax, terrainHeightAt(path, ax, az), az);
        animal.group.rotation.y = Math.atan2(pond.x - ax, pond.z - az);
        group.add(animal.group);
        let haloMat: THREE.MeshBasicMaterial | undefined;
        if (isMain) {
          tagClickable(animal.clickables, stop.projectId);
          clickables.push(...animal.clickables);
          haloMat = addHalo(animal, 0.3, 1.5);
        }
        animals.push({ animal, projectId: isMain ? stop.projectId : null, haloMat });
      };

      place(stop.u - 0.004, 4.9, 1.24, true);   // adult beside the near bank
      place(stop.u + 0.014, 5.2, 0.62, false);  // calf next to it
      place(stop.u + 0.006, 11.4, 1.02, false); // companion across the pond
      return;
    }

    const title = project?.title ?? stop.projectId;
    const signSide = index % 2 === 0 ? 1 : -1;
    const sx = center.x + side.x * 3.9 * signSide;
    const sz = center.z + side.z * 3.9 * signSide;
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
    board.position.set(0, 2.04, 0.07);
    board.castShadow = preset.shadows;

    const signTex = track(makeSignTexture(stop, title, lang, index));
    const signFaceMat = track(
      new THREE.MeshStandardMaterial({
        map: signTex,
        emissiveMap: signTex,
        emissive: new THREE.Color("#ffffff"),
        emissiveIntensity: 1.3,
        roughness: 0.6,
        metalness: 0,
      }),
    );
    const face = new THREE.Mesh(faceGeo, signFaceMat);
    face.position.set(0, 2.04, 0.15);

    // Warm lantern above the sign board.
    const cap = new THREE.Mesh(capGeo, iron);
    cap.position.set(0, 2.78, 0);
    const lanternMat = track(
      new THREE.MeshStandardMaterial({
        color: "#ffe3b4",
        emissive: new THREE.Color("#ffae5c"),
        emissiveIntensity: 2.0,
        roughness: 0.32,
      }),
    );
    lanterns.push(lanternMat);
    const glass = new THREE.Mesh(glassGeo, lanternMat);
    glass.position.set(0, 2.58, 0);

    signGroup.add(plinth, post, halo, board, face, cap, glass);
    if (preset.shadows) {
      const light = new THREE.PointLight(0xffb870, 2.4, 10, 2);
      light.position.set(0, 2.55, 0.4);
      signGroup.add(light);
    }
    group.add(signGroup);

    const signClickables = [board, face, plinth, post];
    tagClickable(signClickables, stop.projectId);
    clickables.push(...signClickables);

    // Animal across the clearing from the sign so neither occludes the other.
    const ax = center.x - side.x * 5.4 * signSide + tangent.x * 1.2;
    const az = center.z - side.z * 5.4 * signSide + tangent.z * 1.2;
    const animal = createAnimal(stop.animal, preset);
    animal.group.scale.setScalar(1.18);
    animal.group.position.set(ax, terrainHeightAt(path, ax, az), az);
    animal.group.rotation.y = Math.atan2(center.x - ax, center.z - az);
    tagClickable(animal.clickables, stop.projectId);
    group.add(animal.group);
    clickables.push(...animal.clickables);

    const animalHaloMat = addHalo(animal, 0.28);
    animals.push({ animal, projectId: stop.projectId, haloMat: animalHaloMat });
  });

  // Ambient wildlife: not tied to any project, so not raycast-clickable.
  AMBIENT_ANIMALS.forEach((spot) => {
    path.pointAt(spot.u, center);
    path.sideAt(spot.u, side);
    const ax = center.x + side.x * spot.offset * spot.side;
    const az = center.z + side.z * spot.offset * spot.side;
    const animal = createAnimal(spot.kind, preset);
    animal.group.scale.setScalar(spot.scale);
    animal.group.position.set(ax, terrainHeightAt(path, ax, az), az);
    animal.group.rotation.y = Math.atan2(center.x - ax, center.z - az);
    group.add(animal.group);
    animals.push({ animal, projectId: null });
  });

  let focusedProject: string | null = null;
  let hoveredProject: string | null = null;

  const applyFocus = () => {
    for (const entry of animals) {
      if (entry.projectId === null) continue;
      const active = entry.projectId === focusedProject;
      entry.animal.setPresenting(active);
      if (entry.haloMat) {
        const hovered = entry.projectId === hoveredProject;
        entry.haloMat.opacity = active ? 0.72 : hovered ? 0.52 : entry.projectId === "smart-video-counter" ? 0.3 : 0.28;
      }
    }
  };

  const focusProject = (projectId: string | null) => {
    focusedProject = projectId;
    applyFocus();
  };
  const setHovered = (projectId: string | null) => {
    if (hoveredProject === projectId) return;
    hoveredProject = projectId;
    applyFocus();
  };

  const update = (cameraPosition: THREE.Vector3, dt: number, elapsed: number) => {
    for (const entry of animals) entry.animal.update(cameraPosition, dt, elapsed);
    lake.update(dt, elapsed);
    for (let i = 0; i < lanterns.length; i++) {
      lanterns[i].emissiveIntensity = 1.9 + Math.sin(elapsed * 5.3 + i * 2.1) * 0.18;
    }
  };

  return {
    group,
    clickables,
    focusProject,
    setHovered,
    update,
    dispose: () => {
      for (const entry of animals) entry.animal.dispose();
      lake.dispose();
      for (const geo of geometries) geo.dispose();
      for (const mat of materials) mat.dispose();
      for (const tex of textures) tex.dispose();
    },
  };
}
