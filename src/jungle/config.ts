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
