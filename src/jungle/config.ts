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
  },
  high: {
    pixelRatioCap: 1.75,
    terrainSegments: 176,
    roadSegments: 360,
    shadows: true,
    shadowMapSize: 2048,
    fogDensity: 0.0115,
    textureSize: 256,
  },
};

export interface JungleStop {
  /** Position along the road curve, 0 = start, 1 = end. */
  u: number;
  projectId: string;
  animal: "tiger" | "gazelle" | "fox";
}

/** Stop order matches the road from entrance to clearing. */
export const JUNGLE_STOPS: readonly JungleStop[] = [
  { u: 0.18, projectId: "ged-2m", animal: "tiger" },
  { u: 0.5, projectId: "elaramed", animal: "gazelle" },
  { u: 0.82, projectId: "3d-tree", animal: "fox" },
];
