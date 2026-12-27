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

export type StopAnimal = "tiger" | "gazelle" | "fox";

export interface JungleStop {
  /** Position along the road curve, 0 = start, 1 = end. */
  u: number;
  projectId: string;
  animal: StopAnimal;
}

/** Stop order matches the road from entrance to clearing. */
export const JUNGLE_STOPS: readonly JungleStop[] = [
  { u: 0.18, projectId: "ged-2m", animal: "tiger" },
  { u: 0.5, projectId: "elaramed", animal: "gazelle" },
  { u: 0.82, projectId: "3d-tree", animal: "fox" },
];
