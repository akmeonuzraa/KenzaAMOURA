import { useRef } from "react";
import { editorialProjects, loc, skillGroups, type Project } from "../lib/content";
import { useI18n } from "../lib/i18n";
import { useEditorialReveal } from "./reveal";

/** Explicit, verifiable links from a skill (English label) to terms in project content. */
const proofTerms: Record<string, string[]> = {
  Python: ["Python"],
  SQL: ["SQL / MySQL", "MySQL"],
  "scikit-learn": ["scikit-learn"],
  RAG: ["RAG", "semantic search", "Qwen2.5-VL"],
  GAN: ["GAN"],
  TensorFlow: ["TensorFlow"],
  Jupyter: ["notebook"],
  Plotly: ["Plotly"],
  Streamlit: ["Streamlit"],
  "Power BI": ["Power BI"],
  Kafka: ["Kafka"],
  "Apache Spark": ["Spark", "PySpark"],
  Docker: ["Docker"],
  Git: ["Git"],
  GitHub: ["GitHub"],
  "Technical documentation": ["documentation", "provenance", "report"],
  "Next.js": ["Next.js"],
};

function provesSkill(skillEn: string, project: Project): boolean {
  const terms = proofTerms[skillEn];
  if (!terms) return false;
  const haystack = [...project.stack, ...project.tags, ...project.built.en].join(" ").toLowerCase();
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
