import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Subtle 3D particle field used behind the hero portrait.
 * - Lazy-loaded by <Hero /> so three.js never blocks first paint.
 * - Pauses when off-screen or when the tab is hidden.
 * - Renders a single static frame for prefers-reduced-motion.
 * - Adapts its palette and blending to the active theme.
 */

const DARK_PALETTE = ["#ff5fb0", "#e0218a", "#a06bff", "#9f7aea", "#ffd1e8", "#ffffff"];
const LIGHT_PALETTE = ["#e0218a", "#c4187a", "#7c3aed", "#db2777", "#f472b6", "#6d28d9"];

interface FieldData {
  positions: Float32Array;
  colorIndex: Uint8Array;
  count: number;
}

function buildField(count: number, haloCount: number): FieldData {
  const total = count + haloCount;
  const positions = new Float32Array(total * 3);
  const colorIndex = new Uint8Array(total);
  const golden = Math.PI * (3 - Math.sqrt(5));

  // Main globe: fibonacci-distributed points with a light radial jitter.
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const y = 1 - 2 * t;
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    const radius = 1.72 * (1 + (Math.random() - 0.5) * 0.16);
    positions[i * 3] = Math.cos(theta) * ring * radius;
    positions[i * 3 + 1] = y * radius * 0.92;
    positions[i * 3 + 2] = Math.sin(theta) * ring * radius;
    colorIndex[i] = Math.floor(Math.random() * 5);
  }

  // Outer dust halo: flattened ring of sparse particles for depth.
  for (let i = 0; i < haloCount; i++) {
    const idx = count + i;
    const angle = Math.random() * Math.PI * 2;
    const radius = 2.15 + Math.random() * 1.15;
    const y = (Math.random() - 0.5) * 0.9;
    positions[idx * 3] = Math.cos(angle) * radius;
    positions[idx * 3 + 1] = y;
    positions[idx * 3 + 2] = Math.sin(angle) * radius * 0.72;
    colorIndex[idx] = 2 + Math.floor(Math.random() * 3);
  }

  return { positions, colorIndex, count: total };
}

function makeColorAttribute(field: FieldData, palette: string[]): Float32Array {
  const colors = new Float32Array(field.count * 3);
  const scratch = new THREE.Color();
  for (let i = 0; i < field.count; i++) {
    scratch.set(palette[field.colorIndex[i] % palette.length]);
    // Convert to linear space so additive blending stays vivid.
    scratch.convertSRGBToLinear();
    colors[i * 3] = scratch.r;
    colors[i * 3 + 1] = scratch.g;
    colors[i * 3 + 2] = scratch.b;
  }
  return colors;
}

export default function ParticleField({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: "low-power",
      });
    } catch {
      // No WebGL (or blocked) -- the CSS glow behind the hero is the fallback.
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isSmall = window.matchMedia("(max-width: 640px)").matches;
    const canvas = renderer.domElement;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmall ? 1.25 : 1.6));
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.setAttribute("aria-hidden", "true");
    host.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 40);
    camera.position.set(0, 0, 5.6);

    const sphereCount = isSmall ? 520 : 1150;
    const haloCount = isSmall ? 140 : 320;
    const field = buildField(sphereCount, haloCount);

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(field.positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(makeColorAttribute(field, DARK_PALETTE), 3));

    const material = new THREE.PointsMaterial({
      size: isSmall ? 0.036 : 0.032,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geometry, material);
    const group = new THREE.Group();
    group.add(points);
    group.rotation.set(0.18, -0.35, 0.06);
    scene.add(group);

    // ---- Theme -------------------------------------------------------
    const applyTheme = () => {
      const light = document.documentElement.dataset.theme === "light";
      const colors = makeColorAttribute(field, light ? LIGHT_PALETTE : DARK_PALETTE);
      const attr = geometry.getAttribute("color") as THREE.BufferAttribute;
      (attr.array as Float32Array).set(colors);
      attr.needsUpdate = true;
      material.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
      material.opacity = light ? 0.8 : 0.92;
      material.size = isSmall ? 0.036 : light ? 0.026 : 0.032;
      material.needsUpdate = true;
    };
    applyTheme();

    const themeObserver = new MutationObserver(applyTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    // ---- Sizing ------------------------------------------------------
    const resize = () => {
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (reduced) renderer.render(scene, camera);
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    resize();

    // ---- Static mode (reduced motion) --------------------------------
    if (reduced) {
      renderer.render(scene, camera);
      return () => {
        themeObserver.disconnect();
        resizeObserver.disconnect();
        geometry.dispose();
        material.dispose();
        renderer.dispose();
        canvas.remove();
      };
    }

    // ---- Pointer parallax --------------------------------------------
    const pointer = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    const onPointerMove = (event: PointerEvent) => {
      target.x = (event.clientX / window.innerWidth) * 2 - 1;
      target.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    // ---- Visibility ---------------------------------------------------
    let onScreen = true;
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        onScreen = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0 },
    );
    intersectionObserver.observe(host);

    // ---- Render loop ---------------------------------------------------
    let raf = 0;
    const clock = new THREE.Clock();
    const baseTilt = group.rotation.x;

    const tick = () => {
      raf = window.requestAnimationFrame(tick);
      if (!onScreen || document.hidden) return;

      const t = clock.getElapsedTime();
      pointer.x += (target.x - pointer.x) * 0.045;
      pointer.y += (target.y - pointer.y) * 0.045;

      group.rotation.y = -0.35 + t * 0.055 + pointer.x * 0.28;
      group.rotation.x = baseTilt + pointer.y * 0.16 + Math.sin(t * 0.25) * 0.02;
      points.position.y = Math.sin(t * 0.45) * 0.035;

      renderer.render(scene, camera);
    };
    raf = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(raf);
      themeObserver.disconnect();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, []);

  return <div ref={hostRef} aria-hidden="true" className={className} />;
}
