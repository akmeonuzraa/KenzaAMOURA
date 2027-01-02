import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";

export interface RoadReflections {
  /** Renders a low-res planar reflection and updates the road shader (call once per frame). */
  update: (mirrorY: number, frame: number, elapsed: number) => void;
  setStrength: (strength: number) => void;
  dispose: () => void;
}

/**
 * Single low-resolution planar reflection shared by the whole winding road.
 * A Reflector provides the oblique-clipped mirrored camera; its render target is
 * sampled by the road's PBR shader, masked by the wetness (roughness) map and a
 * grazing Fresnel term, so signs, lanterns and animals shimmer on the tarmac.
 */
export function createRoadReflections(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  roadMesh: THREE.Mesh,
  roadMaterial: THREE.MeshStandardMaterial,
  width: number,
  height: number,
  strength: number,
): RoadReflections {
  const texW = Math.min(640, Math.max(224, Math.round(width * 0.5)));
  const texH = Math.min(400, Math.max(144, Math.round(height * 0.5)));
  const reflector = new Reflector(new THREE.PlaneGeometry(1, 1), {
    textureWidth: texW,
    textureHeight: texH,
    multisample: 0,
    clipBias: 0.004,
  });
  reflector.rotation.x = -Math.PI / 2;
  reflector.visible = false;
  reflector.updateMatrixWorld(true);

  const uniforms = {
    uReflectMap: { value: reflector.getRenderTarget().texture },
    uReflectMatrix: { value: new THREE.Matrix4() },
    uReflectStrength: { value: strength },
    uReflectTime: { value: 0 },
  };

  const previousCompile = roadMaterial.onBeforeCompile;
  roadMaterial.onBeforeCompile = (shader, webglRenderer) => {
    previousCompile(shader, webglRenderer);
    shader.uniforms.uReflectMap = uniforms.uReflectMap;
    shader.uniforms.uReflectMatrix = uniforms.uReflectMatrix;
    shader.uniforms.uReflectStrength = uniforms.uReflectStrength;
    shader.uniforms.uReflectTime = uniforms.uReflectTime;

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform mat4 uReflectMatrix;
        varying vec4 vReflectProj;`,
      )
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>
        vReflectProj = uReflectMatrix * modelMatrix * vec4(transformed, 1.0);`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform sampler2D uReflectMap;
        uniform float uReflectStrength;
        uniform float uReflectTime;
        varying vec4 vReflectProj;`,
      )
      .replace(
        "#include <opaque_fragment>",
        `vec2 reflectUv = vReflectProj.xy / max(vReflectProj.w, 0.0001);
        float wetness = clamp(1.0 - roughnessFactor, 0.0, 1.0);
        // Gentle animated ripple on wet patches plus normal-driven surface wobble.
        vec2 ripple = vec2(
          sin(reflectUv.y * 90.0 + uReflectTime * 1.5),
          cos(reflectUv.x * 75.0 - uReflectTime * 1.2)
        ) * 0.0012 * wetness;
        vec2 wetUv = clamp(reflectUv + normal.xz * 0.008 + ripple, 0.002, 0.998);
        // Rougher damp tarmac blurs the reflection; puddles stay sharp.
        float blur = 0.0012 + (1.0 - wetness) * 0.006;
        vec3 reflected = texture2D(uReflectMap, wetUv).rgb * 0.52;
        reflected += texture2D(uReflectMap, clamp(wetUv + vec2(blur, 0.0), 0.002, 0.998)).rgb * 0.12;
        reflected += texture2D(uReflectMap, clamp(wetUv - vec2(blur, 0.0), 0.002, 0.998)).rgb * 0.12;
        reflected += texture2D(uReflectMap, clamp(wetUv + vec2(0.0, blur), 0.002, 0.998)).rgb * 0.12;
        reflected += texture2D(uReflectMap, clamp(wetUv - vec2(0.0, blur), 0.002, 0.998)).rgb * 0.12;
        float fresnel = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.0);
        float amount = uReflectStrength * (0.06 + wetness * wetness * 1.15) * (0.42 + fresnel * 0.58);
        outgoingLight = mix(outgoingLight, outgoingLight * 0.42 + reflected * 0.9, amount);
        #include <opaque_fragment>`,
      );
  };
  roadMaterial.customProgramCacheKey = () => "jungle-wet-road-reflection-v2";
  roadMaterial.needsUpdate = true;

  const biasMatrix = new THREE.Matrix4().set(
    0.5, 0, 0, 0.5,
    0, 0.5, 0, 0.5,
    0, 0, 0.5, 0.5,
    0, 0, 0, 1,
  );

  return {
    update: (mirrorY, frame, elapsed) => {
      uniforms.uReflectTime.value = elapsed;
      // Half-rate reflection updates keep the extra render cheap on laptops.
      if (frame % 2 !== 0) return;
      reflector.position.y = mirrorY;
      reflector.updateMatrixWorld(true);
      reflector.visible = false;
      roadMesh.visible = false;
      (reflector.onBeforeRender as unknown as (
        r: THREE.WebGLRenderer,
        s: THREE.Scene,
        c: THREE.Camera,
      ) => void)(renderer, scene, camera);
      reflector.visible = false;
      roadMesh.visible = true;
      const reflectionCamera = reflector.getReflectionCamera(camera) as THREE.PerspectiveCamera;
      uniforms.uReflectMatrix.value
        .copy(biasMatrix)
        .multiply(reflectionCamera.projectionMatrix)
        .multiply(reflectionCamera.matrixWorldInverse);
    },
    setStrength: (value: number) => {
      uniforms.uReflectStrength.value = value;
    },
    dispose: () => {
      reflector.dispose();
    },
  };
}
