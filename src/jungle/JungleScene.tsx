import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { Lang } from "../lib/content";
import { createAtmosphere } from "./atmosphere";
import { FX_PRESETS, JUNGLE_STOPS, QUALITY_PRESETS, type FxLevel, type Quality } from "./config";
import { clamp } from "./math";
import { createPostPipeline } from "./post";
import { RoadPath } from "./path";
import { createRoadReflections } from "./reflections";
import { createRuins } from "./ruins";
import { createStops, type StopsWorld } from "./stops";
import { createWorld } from "./terrain";
import { createForest } from "./vegetation";

interface JungleSceneProps {
  /** Scroll progress [0, 1] through the Projects scroll track (mutable, no React re-render). */
  progressRef: { readonly current: number };
  quality: Quality;
  fx: FxLevel;
  lang: Lang;
  onStopChange: (index: number) => void;
  onSelectProject: (projectId: string) => void;
  selectedProjectId: string | null;
  onError: () => void;
}

export default function JungleScene({
  progressRef,
  quality,
  fx,
  lang,
  onStopChange,
  onSelectProject,
  selectedProjectId,
  onError,
}: JungleSceneProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const stopsRef = useRef<StopsWorld | null>(null);
  const applyFxRef = useRef<((level: FxLevel) => void) | null>(null);
  const fxRef = useRef(fx);

  useEffect(() => {
    fxRef.current = fx;
    applyFxRef.current?.(fx);
  }, [fx]);

  useEffect(() => {
    stopsRef.current?.focusProject(selectedProjectId);
  }, [selectedProjectId]);
  const onStopChangeRef = useRef(onStopChange);
  const onSelectProjectRef = useRef(onSelectProject);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onStopChangeRef.current = onStopChange;
    onSelectProjectRef.current = onSelectProject;
    onErrorRef.current = onError;
  }, [onStopChange, onSelectProject, onError]);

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
    const stops = createStops(path, preset, lang);
    const initialFx = FX_PRESETS[fxRef.current];
    const atmosphere = createAtmosphere(path, preset, initialFx.rayOpacity);
    stopsRef.current = stops;
    scene.add(world.group, forest.group, ruins.group, stops.group, atmosphere.group);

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
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;

    // High: cinematic post chain + planar wet-road reflections + god rays.
    // Low: direct ACES render with no extra full-screen or mirrored passes.
    const high = preset.shadows;
    const initialW = Math.max(1, host.clientWidth);
    const initialH = Math.max(1, host.clientHeight);
    const post = high ? createPostPipeline(renderer, scene, camera, initialW, initialH, initialFx) : null;
    const reflections = high
      ? createRoadReflections(renderer, scene, camera, world.road, world.roadMaterial, initialW, initialH, initialFx.reflectStrength)
      : null;
    applyFxRef.current = (level: FxLevel) => {
      const settings = FX_PRESETS[level];
      post?.setFx(settings);
      reflections?.setStrength(settings.reflectStrength);
      atmosphere.setRayOpacity(settings.rayOpacity);
    };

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
      post?.resize(w, h);
      renderFrame();
    };

    let frame = 0;
    const renderFrame = () => {
      reflections?.update(camPoint.y + 0.06, frame, elapsed);
      if (post) post.render(elapsed);
      else renderer.render(scene, camera);
      frame++;
    };

    updateCamera(currentU);
    resize();
    stops.update(camera.position, 0.016, 0);
    reportStop();
    renderFrame();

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

    // ---- Picking animals & lit signs ---------------------------------
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let hoverRaf = 0;
    let hoverX = 0;
    let hoverY = 0;
    let openTimer = 0;

    const projectIdAt = (clientX: number, clientY: number): string | null => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return null;
      pointerNdc.set(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(pointerNdc, camera);
      const hit = raycaster.intersectObjects(stops.clickables, false)[0];
      return (hit?.object.userData.projectId as string | undefined) ?? null;
    };

    const onPointerDown = (event: PointerEvent) => {
      downX = event.clientX;
      downY = event.clientY;
    };
    const onPointerUp = (event: PointerEvent) => {
      if (Math.hypot(event.clientX - downX, event.clientY - downY) > 7) return;
      const id = projectIdAt(event.clientX, event.clientY);
      if (!id) return;
      // Give the animal a moment to turn toward the camera before the card opens.
      stops.focusProject(id);
      if (openTimer) window.clearTimeout(openTimer);
      openTimer = window.setTimeout(() => onSelectProjectRef.current(id), 420);
    };
    const onPointerMove = (event: PointerEvent) => {
      hoverX = event.clientX;
      hoverY = event.clientY;
      if (hoverRaf) return;
      hoverRaf = window.requestAnimationFrame(() => {
        hoverRaf = 0;
        const id = projectIdAt(hoverX, hoverY);
        stops.setHovered(id);
        canvas.style.cursor = id ? "pointer" : "default";
      });
    };
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointermove", onPointerMove, { passive: true });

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
      atmosphere.update(camera.position, elapsed);
      stops.update(camera.position, dt, elapsed);
      reportStop();
      renderFrame();
    };
    raf = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(raf);
      if (hoverRaf) window.cancelAnimationFrame(hoverRaf);
      if (openTimer) window.clearTimeout(openTimer);
      stopsRef.current = null;
      applyFxRef.current = null;
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointermove", onPointerMove);
      world.dispose();
      forest.dispose();
      ruins.dispose();
      stops.dispose();
      atmosphere.dispose();
      reflections?.dispose();
      post?.dispose();
      sun.shadow.map?.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, [progressRef, quality, lang]);

  return <div ref={hostRef} className="h-full w-full" />;
}
