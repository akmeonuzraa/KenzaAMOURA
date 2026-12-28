/** Shared tuning for the jungle path experience. */

export type Quality = "low" | "high";

export interface QualityPreset {
  pixelRatioCap: number;
  terrainSegments: number;
  roadSegments: number;
  shadows: boolean;
  shadowMapSize: number;
  fogDensity: number;
  textureSize: number;
  /** Vegetation counts per road band (band = 1 / bands of the path). */
  bands: number;
  treesPerBand: number;
  bushesPerBand: number;
  fernsPerBand: number;
  flowersPerBand: number;
  /** Distance from camera below which a band uses high-poly geometry. */
  lodNearDistance: number;
  /** Bands beyond this distance from the camera are culled (fog hides the edge). */
  lodFarDistance: number;
}

export const QUALITY_PRESETS: Record<Quality, QualityPreset> = {
  low: {
    pixelRatioCap: 1,
    terrainSegments: 88,
    roadSegments: 180,
    shadows: false,
    shadowMapSize: 512,
    fogDensity: 0.015,
    textureSize: 128,
    bands: 12,
    treesPerBand: 26,
    bushesPerBand: 34,
    fernsPerBand: 18,
    flowersPerBand: 0,
    lodNearDistance: 16,
    lodFarDistance: 46,
  },
  high: {
    pixelRatioCap: 1.75,
    terrainSegments: 176,
    roadSegments: 360,
    shadows: true,
    shadowMapSize: 2048,
    fogDensity: 0.0115,
    textureSize: 256,
    bands: 16,
    treesPerBand: 48,
    bushesPerBand: 62,
    fernsPerBand: 44,
    flowersPerBand: 32,
    lodNearDistance: 26,
    lodFarDistance: 74,
  },
};

/** Live-adjustable cinematic effect intensity (High quality only; Low stays minimal). */
export type FxLevel = "subtle" | "cinematic" | "vivid";

export interface FxSettings {
  bloomStrength: number;
  bloomRadius: number;
  bloomThreshold: number;
  reflectStrength: number;
  rayOpacity: number;
  /** Strength of teal/warm split toning and contrast. */
  grade: number;
  flare: number;
  grain: number;
  vignette: number;
}

export const FX_PRESETS: Record<FxLevel, FxSettings> = {
  subtle: {
    bloomStrength: 0.14,
    bloomRadius: 0.35,
    bloomThreshold: 0.9,
    reflectStrength: 0.32,
    rayOpacity: 0.045,
    grade: 0.45,
    flare: 0.06,
    grain: 0.004,
    vignette: 0.03,
  },
  cinematic: {
    bloomStrength: 0.36,
    bloomRadius: 0.42,
    bloomThreshold: 0.72,
    reflectStrength: 0.55,
    rayOpacity: 0.085,
    grade: 0.9,
    flare: 0.18,
    grain: 0.008,
    vignette: 0.08,
  },
  vivid: {
    bloomStrength: 0.62,
    bloomRadius: 0.55,
    bloomThreshold: 0.58,
    reflectStrength: 0.78,
    rayOpacity: 0.14,
    grade: 1.15,
    flare: 0.3,
    grain: 0.012,
    vignette: 0.14,
  },
};

export type StopAnimal = "tiger" | "gazelle" | "fox" | "elephant";

export interface JungleStop {
  /** Position along the road curve, 0 = start, 1 = end. */
  u: number;
  projectId: string;
  animal: StopAnimal;
  /** Replaces the lit sign with a small lake and the animal's family. */
  lake?: boolean;
}

/** Small lake at the elephant stop (see terrainHeightAt for the carved basin). */
export const LAKE_SPEC = {
  u: 0.86,
  side: -1 as const,
  offset: 8.4,
  rx: 3.2,
  rz: 2.7,
};

/** Stop order matches the road from entrance to clearing. */
export const JUNGLE_STOPS: readonly JungleStop[] = [
  { u: 0.14, projectId: "ged-2m", animal: "tiger" },
  { u: 0.38, projectId: "elaramed", animal: "gazelle" },
  { u: 0.62, projectId: "3d-tree", animal: "fox" },
  { u: LAKE_SPEC.u, projectId: "smart-video-counter", animal: "elephant", lake: true },
];
