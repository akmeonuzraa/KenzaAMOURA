import { useRef } from "react";
import { editorialProjects, loc, skillGroups, type Project } from "../lib/content";
import { useI18n } from "../lib/i18n";
import { useEditorialReveal } from "./reveal";

/** Explicit, verifiable links from a skill (English label) to terms in project content. */
const proofTerms: Record<string, string[]> = {
  "Python (pandas, NumPy)": ["Python", "pandas"],
  "SQL (MySQL, PostgreSQL)": ["SQL / MySQL", "MySQL"],
  "ETL & automated pipelines": ["pipeline", "Data-processing"],
  "Supervised learning (Random Forest, XGBoost, KNN)": ["Random Forest", "XGBoost", "KNN"],
  "scikit-learn": ["scikit-learn"],
  PyTorch: ["PyTorch"],
  "Model comparison": ["Compared Random Forest", "Model comparison"],
  Jupyter: ["notebook"],
  Streamlit: ["Streamlit"],
  "KPI dashboards": ["KPI indicators", "KPI dashboards"],
  "Automated PDF & monthly reports": ["automated monthly reports"],
  FastAPI: ["FastAPI"],
  Laravel: ["Laravel"],
  Docker: ["Docker"],
  "Git / GitHub (pull requests)": ["Git/GitHub", "Git, GitHub"],
  "GitHub Actions": ["GitHub Actions"],
  React: ["React"],
  "Next.js": ["Next.js"],
  TypeScript: ["TypeScript"],
  "Tailwind CSS": ["Tailwind CSS"],
};

function provesSkill(skillEn: string, project: Project): boolean {
  const terms = proofTerms[skillEn];
  if (!terms) return false;
  const haystack = [
    ...project.stack,
    ...project.tags,
    project.context.en,
    ...project.built.en,
  ]
    .join(" ")
    .toLowerCase();
  return terms.some((term) => haystack.includes(term.toLowerCase()));
}

interface ToolkitProps {
  onSelectProject: (id: string) => void;
}

export default function Toolkit({ onSelectProject }: ToolkitProps) {
  const { t, pick } = useI18n();
  const sectionRef = useRef<HTMLElement>(null);
  useEditorialReveal(sectionRef);

  const openProof = (id: string) => {
    onSelectProject(id);
    document.getElementById("projects")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section id="toolkit" ref={sectionRef} className="ed-section" aria-labelledby="toolkit-title">
      <div className="ed-section__head">
        <span className="ed-label">06 — {t.skills.title}</span>
      </div>

      <h2 id="toolkit-title" className="ed-serif ed-numbers__headline ed-reveal">
        {pick(loc("Tools, backed by work.", "Des outils, appuyés par des projets."))}
      </h2>

      <div className="ed-toolkit__groups">
        {skillGroups.map((group) => (
          <div key={group.id} className="ed-toolkit__group ed-reveal">
            <h3 className="ed-serif">{pick(group.title)}</h3>
            {group.items.map((item) => {
              const proofs = editorialProjects.filter((project) => provesSkill(item.en, project));
              return (
                <div key={item.en} className="ed-skill">
                  <span className="ed-skill__name">{pick(item)}</span>
                  {proofs.length > 0 ? (
                    <div className="ed-skill__proof">
                      {proofs.map((project) => (
                        <button
                          key={project.id}
                          type="button"
                          className="ed-skill__link"
                          onClick={() => openProof(project.id)}
                          title={project.title}
                        >
                          {project.title}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}
