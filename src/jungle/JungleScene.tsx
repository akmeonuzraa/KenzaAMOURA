import { useEffect, useRef } from "react";
import * as THREE from "three";
import { JUNGLE_STOPS, QUALITY_PRESETS, type Quality } from "./config";
import { clamp } from "./math";
import { RoadPath } from "./path";
import { createRuins } from "./ruins";
import { createWorld } from "./terrain";
import { createForest } from "./vegetation";

interface JungleSceneProps {
  /** Scroll progress [0, 1] through the Projects scroll track (mutable, no React re-render). */
  progressRef: { readonly current: number };
  quality: Quality;
  onStopChange: (index: number) => void;
  onError: () => void;
  onReady?: () => void;
}

/** Simple glowing plinth at each of the three story stops (signs/animals arrive in Phase 3). */
function createStopMarkers(path: RoadPath) {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const plinthGeo = new THREE.CylinderGeometry(0.8, 1.0, 0.34, 12);
  const postGeo = new THREE.CylinderGeometry(0.09, 0.12, 2.0, 8);
  const capGeo = new THREE.SphereGeometry(0.13, 10, 8);
  const ringGeo = new THREE.RingGeometry(1.18, 1.38, 32);
  geometries.push(plinthGeo, postGeo, capGeo, ringGeo);

  const stone = new THREE.MeshStandardMaterial({ color: "#4b4a42", roughness: 0.92 });
  const wood = new THREE.MeshStandardMaterial({ color: "#42332a", roughness: 0.88 });
  const glow = new THREE.MeshStandardMaterial({
    color: "#ff8cc9",
    emissive: "#ff4da6",
    emissiveIntensity: 1.6,
    roughness: 0.4,
  });
  const ring = new THREE.MeshBasicMaterial({
    color: "#ff64b4",
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  materials.push(stone, wood, glow, ring);

  const center = new THREE.Vector3();
  const side = new THREE.Vector3();

  for (const stop of JUNGLE_STOPS) {
    path.pointAt(stop.u, center);
    path.sideAt(stop.u, side);
    const x = center.x + side.x * 4.0;
    const z = center.z + side.z * 4.0;
    const ground = path.nearest(x, z).elevation;

    const plinth = new THREE.Mesh(plinthGeo, stone);
    plinth.position.set(x, ground + 0.1, z);
    plinth.castShadow = true;
    plinth.receiveShadow = true;

    const post = new THREE.Mesh(postGeo, wood);
    post.position.set(x, ground + 1.25, z);
    post.castShadow = true;

    const cap = new THREE.Mesh(capGeo, glow);
    cap.position.set(x, ground + 2.3, z);

    const halo = new THREE.Mesh(ringGeo, ring);
    halo.rotation.x = -Math.PI / 2;
    halo.position.set(x, ground + 0.04, z);

    group.add(plinth, post, cap, halo);
  }

  return {
    group,
    dispose: () => {
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
    },
  };
}

export default function JungleScene({
  progressRef,
  quality,
  onStopChange,
  onError,
  onReady,
}: JungleSceneProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const onStopChangeRef = useRef(onStopChange);
  const onErrorRef = useRef(onError);
  const onReadyRef = useRef(onReady);

  useEffect(() => {
    onStopChangeRef.current = onStopChange;
    onErrorRef.current = onError;
    onReadyRef.current = onReady;
  }, [onStopChange, onError, onReady]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const preset = QUALITY_PRESETS[quality];
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: preset.shadows,
        alpha: false,
        powerPreference: preset.shadows ? "high-performance" : "low-power",
      });
    } catch {
      onErrorRef.current();
      return;
    }

    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.setAttribute("aria-hidden", "true");
    host.appendChild(canvas);

    const fogColor = new THREE.Color("#0a1512");
    const scene = new THREE.Scene();
    scene.background = fogColor;
    scene.fog = new THREE.FogExp2(fogColor, preset.fogDensity);

    const camera = new THREE.PerspectiveCamera(56, 1, 0.15, 240);
    const path = new RoadPath();
    const world = createWorld(path, preset);
    const forest = createForest(path, preset);
    const ruins = createRuins(path, preset);
    const markers = createStopMarkers(path);
    scene.add(world.group, forest.group, ruins.group, markers.group);

    const hemi = new THREE.HemisphereLight(0xa9d7b2, 0x1b271c, 1.25);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xffe3bf, 1.55);
    sun.castShadow = preset.shadows;
    sun.shadow.mapSize.set(preset.shadowMapSize, preset.shadowMapSize);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 130;
    sun.shadow.camera.left = -34;
    sun.shadow.camera.right = 34;
    sun.shadow.camera.top = 34;
    sun.shadow.camera.bottom = -34;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.035;
    sun.shadow.radius = 3;
    scene.add(sun, sun.target);

    const fill = new THREE.DirectionalLight(0x7fb4ff, 0.32);
    fill.position.set(-22, 20, -30);
    scene.add(fill);

    renderer.shadowMap.enabled = preset.shadows;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.NoToneMapping;

    const camPoint = new THREE.Vector3();
    const lookPoint = new THREE.Vector3();
    const side = new THREE.Vector3();
    let currentU = clamp(progressRef.current, 0, 1);
    let elapsed = 0;
    let activeStop = -1;

    const updateCamera = (u: number) => {
      const behind = clamp(u - 0.03, 0.002, 0.98);
      const ahead = clamp(u + 0.075, 0.02, 1);
      path.pointAt(behind, camPoint);
      path.sideAt(behind, side);
      const sway = Math.sin(elapsed * 0.55) * 0.05;
      camera.position.set(
        camPoint.x + side.x * (0.3 + sway),
        camPoint.y + 2.15,
        camPoint.z + side.z * (0.3 + sway),
      );
      path.pointAt(ahead, lookPoint);
      lookPoint.y += 1.25;
      camera.lookAt(lookPoint);
      forest.update(camera.position);

      // Keep the shadow frustum centred on the moving camera.
      sun.position.set(camera.position.x + 26, camera.position.y + 44, camera.position.z + 20);
      sun.target.position.copy(lookPoint);
      sun.target.updateMatrixWorld();
    };

    const reportStop = () => {
      let nearestIdx = -1;
      let best = 0.16;
      for (let i = 0; i < JUNGLE_STOPS.length; i++) {
        const d = Math.abs(JUNGLE_STOPS[i].u - currentU);
        if (d < best) {
          best = d;
          nearestIdx = i;
        }
      }
      if (nearestIdx !== activeStop) {
        activeStop = nearestIdx;
        onStopChangeRef.current(nearestIdx);
      }
    };

    const resize = () => {
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, preset.pixelRatioCap));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    };

    updateCamera(currentU);
    resize();
    reportStop();
    onReadyRef.current?.();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    let onScreen = true;
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        onScreen = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0 },
    );
    intersectionObserver.observe(host);

    let tabVisible = !document.hidden;
    const onVisibility = () => {
      tabVisible = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onContextLost = (event: Event) => {
      event.preventDefault();
      onErrorRef.current();
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      raf = window.requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!onScreen || !tabVisible) return;

      elapsed += dt;
      const targetU = clamp(progressRef.current, 0, 1);
      currentU += (targetU - currentU) * (1 - Math.exp(-6 * dt));
      updateCamera(currentU);
      reportStop();
      renderer.render(scene, camera);
    };
    raf = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      world.dispose();
      forest.dispose();
      ruins.dispose();
      markers.dispose();
      sun.shadow.map?.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, [progressRef, quality]);

  return <div ref={hostRef} className="h-full w-full" />;
}
