import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

/** Bloom → ACES filmic tone mapping → cinematic grade + anamorphic flares. */
const CinematicGradeShader = {
  name: "JungleCinematicGrade",
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uFlare: { value: 0.24 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uFlare;
    varying vec2 vUv;

    float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

    void main() {
      vec3 col = texture2D(tDiffuse, vUv).rgb;

      // Subtle horizontal anamorphic streaks from lanterns and emissive signs.
      vec3 streak = vec3(0.0);
      for (int i = -4; i <= 4; i++) {
        float fi = float(i);
        vec2 uv = vec2(clamp(vUv.x + fi * 0.016, 0.002, 0.998), vUv.y);
        vec3 s = texture2D(tDiffuse, uv).rgb;
        float bright = smoothstep(0.68, 0.98, luma(s));
        streak += s * bright * (1.0 - abs(fi) / 5.0);
      }
      col += (streak / 5.0) * vec3(0.42, 0.72, 1.0) * uFlare;

      // Teal shadows, warm highlights and a gentle S-curve.
      float l = luma(col);
      col *= mix(vec3(0.88, 1.02, 1.02), vec3(1.04, 1.0, 0.94), smoothstep(0.15, 0.8, l));
      col = mix(vec3(l), col, 1.08);
      col = clamp((col - 0.5) * 1.06 + 0.5, 0.0, 1.0);

      // Soft vignette and fine film grain.
      vec2 d = (vUv - 0.5) * vec2(1.0, 0.85);
      col *= 1.0 - smoothstep(0.32, 0.78, length(d)) * 0.26;
      float grain = fract(sin(dot(vUv * 512.0 + uTime * 13.7, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
      col += grain * 0.016;

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `,
};

export interface PostPipeline {
  render: (elapsed: number) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
}

export function createPostPipeline(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  width: number,
  height: number,
): PostPipeline {
  const pixelRatio = renderer.getPixelRatio();
  const target = new THREE.WebGLRenderTarget(
    Math.max(1, Math.round(width * pixelRatio)),
    Math.max(1, Math.round(height * pixelRatio)),
    {
      type: THREE.HalfFloatType,
      samples: 2,
    },
  );
  const composer = new EffectComposer(renderer, target);
  // Cap HDR buffer resolution for smooth 60fps on laptop GPUs while keeping MSAA.
  const postRatio = Math.min(pixelRatio, 1.25);
  composer.setPixelRatio(postRatio);
  const renderPass = new RenderPass(scene, camera);
  const bloom = new UnrealBloomPass(new THREE.Vector2(width, height), 0.48, 0.6, 0.82);
  const output = new OutputPass();
  const grade = new ShaderPass(CinematicGradeShader);

  composer.addPass(renderPass);
  composer.addPass(bloom);
  composer.addPass(output);
  composer.addPass(grade);

  const setSizes = (w: number, h: number) => {
    const cssW = Math.max(1, w);
    const cssH = Math.max(1, h);
    composer.setSize(cssW, cssH);
    // Softer, cheaper bloom at 60% of the framebuffer resolution.
    bloom.setSize(Math.max(1, Math.round(cssW * postRatio * 0.6)), Math.max(1, Math.round(cssH * postRatio * 0.6)));
  };
  setSizes(width, height);

  return {
    render: (elapsed: number) => {
      grade.uniforms.uTime.value = elapsed;
      composer.render();
    },
    resize: setSizes,
    dispose: () => {
      bloom.dispose();
      output.dispose();
      grade.dispose();
      composer.dispose();
    },
  };
}
