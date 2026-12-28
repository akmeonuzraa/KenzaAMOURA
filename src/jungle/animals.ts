import * as THREE from "three";
import type { QualityPreset } from "./config";

export type AnimalKind = "tiger" | "gazelle" | "fox" | "deer" | "owl" | "turtle" | "elephant";

export interface Animal {
  group: THREE.Group;
  clickables: THREE.Object3D[];
  setPresenting: (active: boolean) => void;
  update: (cameraPosition: THREE.Vector3, dt: number, elapsed: number) => void;
  dispose: () => void;
}

function makeFurTexture(kind: AnimalKind, size: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");

  const base =
    kind === "tiger" ? "#d98236"
    : kind === "gazelle" ? "#c99d6b"
    : kind === "fox" ? "#c8602e"
    : kind === "deer" ? "#a97b52"
    : kind === "owl" ? "#8b6b4d"
    : kind === "elephant" ? "#8b8e91"
    : "#5d7343";
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  if (kind === "elephant") {
    // Wrinkled grey hide with subtle dusty highlight.
    ctx.strokeStyle = "rgba(48,52,55,0.28)";
    ctx.lineWidth = Math.max(1, size / 96);
    for (let i = 0; i < 22; i++) {
      const y = (i / 22) * size;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(size * 0.3, y + 4, size * 0.65, y - 4, size, y + 2);
      ctx.stroke();
    }
  } else {
    // Cream / white underside band along the lower UV strip.
    const belly = ctx.createLinearGradient(0, size * 0.68, 0, size);
    belly.addColorStop(0, "rgba(242,232,214,0)");
    belly.addColorStop(0.45, "rgba(242,232,214,0.85)");
    belly.addColorStop(1, "rgba(242,232,214,1)");
    ctx.fillStyle = belly;
    ctx.fillRect(0, size * 0.68, size, size * 0.32);
  }

  if (kind === "tiger") {
    ctx.strokeStyle = "#241914";
    ctx.lineCap = "round";
    for (let i = 0; i < 11; i++) {
      const x = ((i + 0.4) / 11) * size;
      const width = size * (0.022 + (i % 3) * 0.009);
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(
        x + Math.sin(i * 1.7) * size * 0.04, size * 0.28,
        x - Math.cos(i * 2.1) * size * 0.05, size * 0.5,
        x + Math.sin(i * 0.9) * size * 0.03, size * 0.72,
      );
      ctx.stroke();
    }
  } else if (kind === "gazelle" || kind === "deer") {
    // Dark flank stripe separating tan back from pale belly.
    ctx.fillStyle = kind === "deer" ? "rgba(74,52,38,0.4)" : "rgba(76,52,36,0.65)";
    ctx.fillRect(0, size * 0.66, size, size * 0.035);
  } else if (kind === "owl") {
    // Speckled plumage bars.
    ctx.fillStyle = "rgba(52,36,24,0.35)";
    for (let i = 0; i < 18; i++) {
      ctx.fillRect((i * 37) % size, (i * 53) % size, size * 0.06, size * 0.025);
    }
  } else if (kind === "fox") {
    // Fox: darker dorsal shading and subtle rufous grain.
    const back = ctx.createLinearGradient(0, 0, 0, size * 0.5);
    back.addColorStop(0, "rgba(110,44,22,0.45)");
    back.addColorStop(1, "rgba(110,44,22,0)");
    ctx.fillStyle = back;
    ctx.fillRect(0, 0, size, size * 0.5);
  }

  // Short fur grain.
  let seed = kind === "tiger" ? 17 : kind === "gazelle" ? 41 : 73;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < size * 6; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = rand() > 0.5 ? "rgba(255,235,205,0.08)" : "rgba(50,30,20,0.08)";
    ctx.fillRect(x, y, 1 + rand() * 2, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

function makeMaterials(kind: AnimalKind, preset: QualityPreset) {
  const furMap = makeFurTexture(kind, Math.min(preset.textureSize, 256));
  const fur = new THREE.MeshStandardMaterial({ map: furMap, roughness: 0.88, metalness: 0 });
  const dark = new THREE.MeshStandardMaterial({ color: "#241c18", roughness: 0.72 });
  const cream = new THREE.MeshStandardMaterial({ color: "#f0e4d4", roughness: 0.86 });
  const eye = new THREE.MeshStandardMaterial({
    color: "#ffd27a",
    emissive: new THREE.Color("#ff9b38"),
    emissiveIntensity: 0.7,
    roughness: 0.25,
  });
  const horn = new THREE.MeshStandardMaterial({ color: "#44372c", roughness: 0.62 });
  const shell = new THREE.MeshStandardMaterial({ color: "#3a4c2b", roughness: 0.76 });
  const ivory = new THREE.MeshStandardMaterial({ color: "#f0e4cb", roughness: 0.42 });
  return { furMap, fur, dark, cream, eye, horn, shell, ivory };
}

function shortestAngle(from: number, to: number): number {
  let diff = (to - from) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export function createAnimal(kind: AnimalKind, preset: QualityPreset): Animal {
  const group = new THREE.Group();
  const meshes: THREE.Mesh[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const mats = makeMaterials(kind, preset);
  const materials: THREE.Material[] = [mats.fur, mats.dark, mats.cream, mats.eye, mats.horn, mats.shell, mats.ivory];

  const add = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    pos: [number, number, number],
    rot: [number, number, number] = [0, 0, 0],
    scale: [number, number, number] = [1, 1, 1],
  ): THREE.Mesh => {
    geometries.push(geo);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    mesh.scale.set(...scale);
    mesh.castShadow = preset.shadows;
    mesh.receiveShadow = true;
    parent.add(mesh);
    meshes.push(mesh);
    return mesh;
  };

  const bodyPivot = new THREE.Group();
  const headPivot = new THREE.Group();
  const tailPivot = new THREE.Group();
  group.add(bodyPivot);
  bodyPivot.add(headPivot, tailPivot);

  const detail = preset.shadows ? 14 : 8;
  const sphere = (r: number, w = detail, h = Math.max(6, detail - 2)) =>
    new THREE.SphereGeometry(r, w, h);
  const cylinder = (rt: number, rb: number, h: number, radial = preset.shadows ? 8 : 6) =>
    new THREE.CylinderGeometry(rt, rb, h, radial);
  const cone = (r: number, h: number, radial = preset.shadows ? 8 : 6) =>
    new THREE.ConeGeometry(r, h, radial);

  let torso: THREE.Mesh;
  let headHeight = 1.4;
  let trunkPivot: THREE.Group | null = null;
  const earPivots: { pivot: THREE.Group; side: number }[] = [];

  if (kind === "tiger") {
    torso = add(bodyPivot, sphere(0.62), mats.fur, [0, 0.96, 0], [0, 0, 0], [0.62, 0.58, 1.25]);
    add(bodyPivot, sphere(0.36), mats.fur, [0, 1.14, 0.64], [0.25, 0, 0], [1, 1, 1.1]);
    // Four sturdy striped legs with pale paws.
    for (const [lx, lz] of [[-0.3, 0.46], [0.3, 0.46], [-0.3, -0.48], [0.3, -0.48]]) {
      add(bodyPivot, cylinder(0.13, 0.16, 0.78), mats.fur, [lx, 0.39, lz]);
      add(bodyPivot, sphere(0.15), mats.cream, [lx, 0.09, lz + 0.04], [0, 0, 0], [1, 0.55, 1.25]);
    }
    headPivot.position.set(0, 1.42, 0.82);
    headHeight = 1.42;
    add(headPivot, sphere(0.33), mats.fur, [0, 0, 0], [0, 0, 0], [1, 0.92, 1.05]);
    add(headPivot, sphere(0.19), mats.cream, [0, -0.1, 0.26], [0, 0, 0], [1.1, 0.75, 0.95]);
    add(headPivot, sphere(0.07), mats.dark, [0, -0.03, 0.44], [0, 0, 0], [1.2, 0.8, 0.7]);
    add(headPivot, sphere(0.14), mats.cream, [-0.22, -0.12, 0.12], [0, 0, 0], [0.9, 0.7, 0.7]);
    add(headPivot, sphere(0.14), mats.cream, [0.22, -0.12, 0.12], [0, 0, 0], [0.9, 0.7, 0.7]);
    for (const ex of [-0.16, 0.16]) {
      add(headPivot, cone(0.1, 0.16), mats.fur, [ex, 0.29, -0.03], [-0.15, 0, ex > 0 ? -0.2 : 0.2]);
      add(headPivot, sphere(0.045), mats.eye, [ex * 1.05, 0.06, 0.27]);
    }
    tailPivot.position.set(0, 1.04, -0.72);
    add(tailPivot, cylinder(0.055, 0.09, 0.95), mats.fur, [0, -0.12, -0.44], [1.18, 0, 0]);
    add(tailPivot, sphere(0.09), mats.dark, [0, -0.3, -0.86]);
  } else if (kind === "gazelle") {
    torso = add(bodyPivot, sphere(0.42), mats.fur, [0, 1.08, 0], [0, 0, 0], [0.56, 0.6, 1.35]);
    add(bodyPivot, sphere(0.25), mats.fur, [0, 1.42, 0.46], [0.5, 0, 0], [0.85, 1.25, 0.85]);
    // Slender legs with dark hooves.
    for (const [lx, lz] of [[-0.2, 0.34], [0.2, 0.34], [-0.2, -0.36], [0.2, -0.36]]) {
      add(bodyPivot, cylinder(0.045, 0.06, 0.94), mats.fur, [lx, 0.48, lz]);
      add(bodyPivot, cylinder(0.055, 0.06, 0.1), mats.dark, [lx, 0.05, lz]);
    }
    headPivot.position.set(0, 1.86, 0.65);
    headHeight = 1.86;
    add(headPivot, sphere(0.21), mats.fur, [0, 0, 0], [0, 0, 0], [0.85, 0.85, 1.35]);
    add(headPivot, sphere(0.12), mats.cream, [0, -0.06, 0.2], [0, 0, 0], [0.9, 0.75, 1]);
    add(headPivot, sphere(0.04), mats.dark, [0, -0.02, 0.3]);
    for (const ex of [-0.17, 0.17]) {
      add(headPivot, cone(0.07, 0.14), mats.fur, [ex, 0.12, -0.08], [-0.25, 0, ex > 0 ? -0.55 : 0.55]);
      add(headPivot, sphere(0.04), mats.dark, [ex * 0.85, 0.03, 0.12]);
    }
    // Ringed curved horns.
    for (const hx of [-0.08, 0.08]) {
      add(headPivot, cylinder(0.012, 0.035, 0.58), mats.horn, [hx, 0.42, -0.05], [-0.22, 0, hx > 0 ? -0.12 : 0.12]);
    }
    tailPivot.position.set(0, 1.16, -0.56);
    add(tailPivot, cone(0.08, 0.28), mats.dark, [0, -0.1, -0.14], [-0.7, 0, 0]);
  } else if (kind === "deer") {
    torso = add(bodyPivot, sphere(0.4), mats.fur, [0, 0.98, 0], [0, 0, 0], [0.55, 0.58, 1.28]);
    add(bodyPivot, sphere(0.2), mats.cream, [0, 0.94, -0.5], [0, 0, 0], [0.8, 0.7, 0.7]);
    for (const [lx, lz] of [[-0.19, 0.34], [0.19, 0.34], [-0.19, -0.36], [0.19, -0.36]]) {
      add(bodyPivot, cylinder(0.04, 0.055, 0.84), mats.fur, [lx, 0.43, lz]);
      add(bodyPivot, cylinder(0.05, 0.055, 0.09), mats.dark, [lx, 0.05, lz]);
    }
    headPivot.position.set(0, 1.6, 0.56);
    headHeight = 1.6;
    add(headPivot, sphere(0.19), mats.fur, [0, 0, 0], [0, 0, 0], [0.85, 0.85, 1.25]);
    add(headPivot, sphere(0.1), mats.cream, [0, -0.06, 0.18], [0, 0, 0], [0.9, 0.7, 1]);
    add(headPivot, sphere(0.04), mats.dark, [0, -0.02, 0.28]);
    for (const ex of [-0.16, 0.16]) {
      add(headPivot, cone(0.075, 0.16), mats.fur, [ex, 0.11, -0.08], [-0.2, 0, ex > 0 ? -0.55 : 0.55]);
      add(headPivot, sphere(0.04), mats.dark, [ex * 0.85, 0.02, 0.11]);
      // Branching antlers.
      add(headPivot, cylinder(0.012, 0.025, 0.42), mats.horn, [ex * 0.55, 0.36, -0.04], [-0.12, 0, ex > 0 ? -0.28 : 0.28]);
      add(headPivot, cylinder(0.01, 0.018, 0.2), mats.horn, [ex * 1.05, 0.5, -0.04], [0, 0, ex > 0 ? -0.6 : 0.6]);
    }
    tailPivot.position.set(0, 1.06, -0.56);
    add(tailPivot, sphere(0.1), mats.cream, [0, -0.06, -0.12], [0, 0, 0], [0.8, 0.8, 1.3]);
  } else if (kind === "owl") {
    torso = add(bodyPivot, sphere(0.34), mats.fur, [0, 0.52, 0], [0, 0, 0], [0.92, 1.25, 0.85]);
    add(bodyPivot, sphere(0.26), mats.cream, [0, 0.42, 0.2], [0, 0, 0], [0.8, 1.0, 0.5]);
    add(bodyPivot, cylinder(0.09, 0.14, 0.18), mats.dark, [0, 0.09, 0.06]);
    headPivot.position.set(0, 0.98, 0.06);
    headHeight = 0.98;
    add(headPivot, sphere(0.28), mats.fur, [0, 0, 0], [0, 0, 0], [1.05, 0.92, 0.95]);
    for (const ex of [-0.14, 0.14]) {
      add(headPivot, cylinder(0.09, 0.09, 0.05), mats.cream, [ex, 0.02, 0.23], [Math.PI / 2, 0, 0]);
      add(headPivot, sphere(0.055), mats.eye, [ex, 0.02, 0.26]);
      add(headPivot, cone(0.07, 0.18), mats.fur, [ex * 1.25, 0.25, 0], [0, 0, ex > 0 ? -0.22 : 0.22]);
    }
    add(headPivot, cone(0.04, 0.1), mats.horn, [0, -0.06, 0.28], [Math.PI / 2, 0, 0]);
    tailPivot.position.set(0, 0.35, -0.3);
    add(tailPivot, cone(0.16, 0.36), mats.fur, [0, -0.08, -0.14], [-1.1, 0, 0]);
  } else if (kind === "turtle") {
    torso = add(bodyPivot, sphere(0.42), mats.shell, [0, 0.28, 0], [0, 0, 0], [1, 0.62, 1.3]);
    add(bodyPivot, sphere(0.36), mats.cream, [0, 0.16, 0], [0, 0, 0], [0.95, 0.3, 1.2]);
    for (const [lx, lz] of [[-0.34, 0.32], [0.34, 0.32], [-0.34, -0.32], [0.34, -0.32]]) {
      add(bodyPivot, sphere(0.12), mats.fur, [lx, 0.11, lz], [0, 0, 0], [1, 0.65, 1.2]);
    }
    headPivot.position.set(0, 0.28, 0.52);
    headHeight = 0.28;
    add(headPivot, sphere(0.14), mats.fur, [0, 0, 0.08], [0, 0, 0], [0.85, 0.8, 1.25]);
    for (const ex of [-0.08, 0.08]) {
      add(headPivot, sphere(0.028), mats.dark, [ex, 0.03, 0.17]);
    }
    tailPivot.position.set(0, 0.2, -0.52);
    add(tailPivot, cone(0.06, 0.2), mats.fur, [0, -0.02, -0.1], [-Math.PI / 2, 0, 0]);
  } else if (kind === "elephant") {
    torso = add(bodyPivot, sphere(0.85), mats.fur, [0, 1.42, 0], [0, 0, 0], [0.82, 0.78, 1.12]);
    add(bodyPivot, sphere(0.5), mats.fur, [0, 1.78, 0.44], [0, 0, 0], [0.9, 0.8, 0.9]);
    // Four pillar-like legs with pale toenails.
    for (const [lx, lz] of [[-0.42, 0.52], [0.42, 0.52], [-0.42, -0.54], [0.42, -0.54]]) {
      add(bodyPivot, cylinder(0.19, 0.24, 1.05), mats.fur, [lx, 0.53, lz]);
      add(bodyPivot, cylinder(0.24, 0.25, 0.1), mats.cream, [lx, 0.05, lz]);
    }
    headPivot.position.set(0, 1.98, 0.9);
    headHeight = 1.98;
    add(headPivot, sphere(0.48), mats.fur, [0, 0, 0]);
    add(headPivot, sphere(0.36), mats.fur, [0, 0.18, 0.2], [0, 0, 0], [1, 0.95, 0.9]);
    // Large flapping ears on pivots.
    for (const ex of [-0.44, 0.44]) {
      const ear = new THREE.Group();
      ear.position.set(ex, 0.04, -0.06);
      headPivot.add(ear);
      earPivots.push({ pivot: ear, side: Math.sign(ex) });
      add(ear, sphere(0.42), mats.fur, [Math.sign(ex) * 0.18, -0.04, -0.04], [0, Math.sign(ex) * 0.35, 0], [0.22, 1.08, 0.92]);
      add(headPivot, sphere(0.042), mats.dark, [ex * 0.72, 0.08, 0.3]);
    }
    // Curved ivory tusks.
    for (const tx of [-0.24, 0.24]) {
      add(headPivot, cone(0.06, 0.62), mats.ivory, [tx, -0.22, 0.47], [Math.PI / 2 - 0.24, 0, tx > 0 ? -0.12 : 0.12]);
    }
    // Articulated trunk hanging from the face.
    trunkPivot = new THREE.Group();
    trunkPivot.position.set(0, -0.16, 0.44);
    headPivot.add(trunkPivot);
    add(trunkPivot, cylinder(0.12, 0.15, 0.36), mats.fur, [0, -0.15, 0.06], [0.3, 0, 0]);
    add(trunkPivot, cylinder(0.095, 0.12, 0.34), mats.fur, [0, -0.44, 0.16], [0.52, 0, 0]);
    add(trunkPivot, cylinder(0.075, 0.095, 0.3), mats.fur, [0, -0.68, 0.32], [0.78, 0, 0]);
    add(trunkPivot, sphere(0.085), mats.fur, [0, -0.82, 0.45], [0, 0, 0], [0.9, 0.8, 1]);
    tailPivot.position.set(0, 1.4, -0.96);
    add(tailPivot, cylinder(0.045, 0.06, 0.72), mats.fur, [0, -0.3, -0.08], [0.25, 0, 0]);
    add(tailPivot, cone(0.09, 0.22), mats.dark, [0, -0.66, -0.18], [0.25, 0, 0]);
  } else {
    torso = add(bodyPivot, sphere(0.4), mats.fur, [0, 0.7, 0], [0, 0, 0], [0.58, 0.6, 1.3]);
    add(bodyPivot, sphere(0.28), mats.cream, [0, 0.78, 0.42], [0, 0, 0], [0.85, 0.85, 0.9]);
    for (const [lx, lz] of [[-0.2, 0.32], [0.2, 0.32], [-0.2, -0.34], [0.2, -0.34]]) {
      add(bodyPivot, cylinder(0.05, 0.075, 0.52), mats.dark, [lx, 0.27, lz]);
      add(bodyPivot, sphere(0.08), mats.dark, [lx, 0.05, lz + 0.03], [0, 0, 0], [1, 0.6, 1.2]);
    }
    headPivot.position.set(0, 1.06, 0.62);
    headHeight = 1.06;
    add(headPivot, sphere(0.25), mats.fur, [0, 0, 0], [0, 0, 0], [0.95, 0.88, 1]);
    add(headPivot, cone(0.12, 0.34), mats.fur, [0, -0.06, 0.26], [Math.PI / 2, 0, 0]);
    add(headPivot, sphere(0.045), mats.dark, [0, -0.05, 0.43]);
    add(headPivot, sphere(0.14), mats.cream, [-0.18, -0.1, 0.12], [0, 0, 0], [0.9, 0.7, 0.7]);
    add(headPivot, sphere(0.14), mats.cream, [0.18, -0.1, 0.12], [0, 0, 0], [0.9, 0.7, 0.7]);
    for (const ex of [-0.15, 0.15]) {
      add(headPivot, cone(0.09, 0.26), mats.fur, [ex, 0.26, -0.02], [-0.1, 0, ex > 0 ? -0.16 : 0.16]);
      add(headPivot, cone(0.04, 0.1), mats.dark, [ex, 0.34, -0.02], [-0.1, 0, ex > 0 ? -0.16 : 0.16]);
      add(headPivot, sphere(0.04), mats.eye, [ex * 1.05, 0.04, 0.19]);
    }
    // Bushy tail with white tip.
    tailPivot.position.set(0, 0.78, -0.54);
    add(tailPivot, sphere(0.24), mats.fur, [0, -0.02, -0.38], [0, 0, 0], [0.9, 0.9, 2.1]);
    add(tailPivot, sphere(0.17), mats.cream, [0, -0.04, -0.78], [0, 0, 0], [0.9, 0.9, 1.2]);
  }

  const torsoBaseY = torso.scale.y;
  let bodyYaw = 0;
  let headYaw = 0;
  let headPitch = 0;
  let presentBlend = 0;
  let presenting = false;
  const baseHeadPos = headPivot.position.clone();

  // Ground contact shadow proxy so animals never look like they float on Low quality.
  const shadowGeo = new THREE.CircleGeometry(
    kind === "elephant" ? 1.05 : kind === "turtle" ? 0.55 : kind === "owl" ? 0.4 : 0.7,
    16,
  );
  const shadowMat = new THREE.MeshBasicMaterial({
    color: "#050b08",
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  geometries.push(shadowGeo);
  materials.push(shadowMat);
  const shadow = new THREE.Mesh(shadowGeo, shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  shadow.scale.set(1, kind === "turtle" || kind === "owl" ? 1 : kind === "elephant" ? 1.25 : 1.5, 1);
  group.add(shadow);

  const setPresenting = (active: boolean) => {
    presenting = active;
  };

  const update = (cameraPosition: THREE.Vector3, dt: number, elapsed: number) => {
    const dx = cameraPosition.x - group.position.x;
    const dz = cameraPosition.z - group.position.z;
    const distance = Math.hypot(dx, dz);
    const worldTargetYaw = Math.atan2(dx, dz);
    const interest = Math.max(
      THREE.MathUtils.clamp((26 - distance) / 16, 0, 1),
      presentBlend,
    );
    const desiredRelative = shortestAngle(group.rotation.y, worldTargetYaw) * interest;

    presentBlend += ((presenting ? 1 : 0) - presentBlend) * (1 - Math.exp(-7 * dt));
    const smooth = 1 - Math.exp(-3.6 * dt);
    const bodyTarget = desiredRelative * (0.55 + presentBlend * 0.45);
    bodyYaw += (bodyTarget - bodyYaw) * smooth;
    headYaw += (THREE.MathUtils.clamp(desiredRelative - bodyYaw, -0.45, 0.45) - headYaw) * (1 - Math.exp(-5.5 * dt));
    bodyPivot.rotation.y = bodyYaw;

    const eyeHeight = cameraPosition.y - (group.position.y + headHeight);
    const pitchTarget = THREE.MathUtils.clamp(Math.atan2(eyeHeight, Math.max(2, distance)) * 0.55, -0.3, 0.35) * interest;
    headPitch += (pitchTarget - headPitch) * smooth;
    // headPivot is a child of bodyPivot: the two yaws add up in world space.
    headPivot.rotation.y = headYaw;
    // Presenting animals lift their head and give a small attentive nod.
    headPivot.rotation.x = headPitch - presentBlend * 0.12 + Math.sin(elapsed * 4.5) * 0.035 * presentBlend;
    headPivot.rotation.z = Math.sin(elapsed * 1.3) * 0.02;
    headPivot.position.y = baseHeadPos.y + Math.sin(elapsed * 1.8) * 0.015 + presentBlend * 0.05;

    tailPivot.rotation.y = Math.sin(elapsed * (kind === "fox" ? 1.9 : 1.3)) * (0.24 + presentBlend * 0.2);
    torso.scale.y = torsoBaseY * (1 + Math.sin(elapsed * 2.1) * 0.012);
    if (trunkPivot) {
      trunkPivot.rotation.x = Math.sin(elapsed * 1.4) * 0.07 - presentBlend * 0.12;
      trunkPivot.rotation.z = Math.sin(elapsed * 0.9) * 0.09;
    }
    for (const ear of earPivots) {
      ear.pivot.rotation.y = ear.side * (0.12 + Math.sin(elapsed * 1.7 + ear.side) * 0.08 + presentBlend * 0.12);
    }
  };

  return {
    group,
    clickables: meshes,
    setPresenting,
    update,
    dispose: () => {
      for (const geo of geometries) geo.dispose();
      for (const mat of materials) mat.dispose();
      mats.furMap.dispose();
    },
  };
}
