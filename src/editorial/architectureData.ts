import { loc, type L, type Project } from "../lib/content";

export type NodeKind = "API" | "DATABASE" | "MODEL" | "DASHBOARD" | "GITHUB";
export type StepKind = "API" | "DATABASE" | "MODEL" | "DASHBOARD" | "PIPELINE";
export type FilterKey = "backend" | "data" | "ai";

export interface PipelineStep {
  kind: StepKind;
  text: L;
}

/** Primary node badge, derived from the project's real stack / tags. */
export function nodeKind(project: Project): NodeKind {
  const stack = project.stack.join(" ").toLowerCase();
  if (project.id === "trucknet" || project.id === "safedetect") return "GITHUB";
  if (/xgboost|yolo11m|scikit-learn|qwen2\.5-vl|tf-idf/.test(stack)) return "MODEL";
  if (/laravel|fastapi/.test(stack)) return "API";
  if (/cloud firestore|mysql/.test(stack)) return "DATABASE";
  return "DASHBOARD";
}

/** Classify a real "built" bullet by the concrete component it describes. */
function stepKind(text: string): StepKind {
  const t = text.toLowerCase();
  if (/yolo|qwen|tf-idf|xgboost|random forest|knn|naive bayes|model|cross-validation|classification|vlm/.test(t)) {
    return "MODEL";
  }
  if (/laravel|fastapi|rest api|api|backend/.test(t)) return "API";
  if (/mysql|firestore|database|local-storage|localstorage|json artifacts/.test(t)) return "DATABASE";
  if (/streamlit|dashboard|report|ui|interface|visuali|grid|chart|donut|ranking|flutter|material 3|three\.js|react|next\.js/.test(t)) {
    return "DASHBOARD";
  }
  return "PIPELINE";
}

/** The project's real pipeline, step by step, straight from content.ts built[]. */
export function pipelineSteps(project: Project): PipelineStep[] {
  return project.built.en.map((en, index) => ({
    kind: stepKind(en),
    text: loc(en, project.built.fr[index] ?? en),
  }));
}

const filterTerms: Record<FilterKey, string[]> = {
  backend: [
    "Laravel",
    "FastAPI",
    "REST APIs",
    "Docker",
    "GitHub Actions",
    "Next.js",
    "Vite",
    "Firebase",
    "Cloud Firestore",
    "backend",
  ],
  data: [
    "Python",
    "pandas",
    "SQL / MySQL",
    "ETL",
    "pipeline",
    "KPI",
    "reporting",
    "Orphanet",
    "Firestore",
    "data-processing",
  ],
  ai: [
    "scikit-learn",
    "XGBoost",
    "Random Forest",
    "KNN",
    "TF-IDF",
    "YOLO11m",
    "Qwen2.5-VL",
    "PyTorch",
    "supervis",
    "computer vision",
    "model",
    "VLM",
  ],
};

/** Only highlight paths backed by exact stack / category / built / context terms. */
export function matchesFilter(project: Project, filter: FilterKey | null): boolean {
  if (!filter) return true;
  const haystack = [
    ...project.stack,
    ...project.tags,
    project.category.en,
    project.context.en,
    ...project.built.en,
  ]
    .join(" ")
    .toLowerCase();
  return filterTerms[filter].some((term) => haystack.includes(term.toLowerCase()));
}

/** Coordinates in the 1800 x 1100 architecture canvas, ordered like the 9-link list. */
export const nodePositions: { x: number; y: number }[] = [
  { x: 240, y: 250 },  // TruckNet
  { x: 620, y: 180 },  // GED-2M
  { x: 1020, y: 250 }, // OKSER Maroc Website
  { x: 1420, y: 180 }, // elaraMed
  { x: 1560, y: 560 }, // Smart Video Counter
  { x: 1160, y: 640 }, // SafeDetect
  { x: 760, y: 560 },  // Habit Tracker
  { x: 380, y: 760 },  // FoodChain
  { x: 880, y: 900 },  // 3D-Tree
];

/** Spine links keep the camera path continuous; extra links come from shared real stack terms. */
export function architectureEdges(projects: Project[]): { from: number; to: number; shared: boolean }[] {
  const edges: { from: number; to: number; shared: boolean }[] = [];
  for (let i = 0; i < projects.length - 1; i += 1) {
    edges.push({ from: i, to: i + 1, shared: false });
  }

  const knownTerms = [
    "Python", "FastAPI", "Docker", "Laravel", "React", "Next.js", "TypeScript",
    "Git", "GitHub", "Streamlit", "PyTorch", "scikit-learn", "XGBoost", "MySQL",
  ];

  for (let i = 0; i < projects.length; i += 1) {
    for (let j = i + 2; j < projects.length; j += 1) {
      const shared = knownTerms.filter((term) => {
        const inI = [...projects[i].stack, ...projects[i].tags].join(" ").toLowerCase().includes(term.toLowerCase());
        const inJ = [...projects[j].stack, ...projects[j].tags].join(" ").toLowerCase().includes(term.toLowerCase());
        return inI && inJ;
      });
      if (shared.length > 0) edges.push({ from: i, to: j, shared: true });
    }
  }
  return edges;
}

/** Result text strictly from evaluated project notes in content.ts, else null. */
export function resultNote(project: Project): L | null {
  if (project.id === "elaramed") return loc(project.built.en[0], project.built.fr[0]);
  if (project.id === "smart-video-counter") return loc(project.built.en[3], project.built.fr[3]);
  return null;
}
