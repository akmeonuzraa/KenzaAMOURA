import { useEffect, useMemo, useRef, useState } from "react";
import { editorialProjects, loc, type Project } from "../lib/content";
import { useI18n } from "../lib/i18n";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { useEditorialReveal } from "./reveal";
import "./keyboard.css";

type Zone = "Data" | "AI" | "Backend" | "DevOps";

interface KeyDef {
  id: string;
  label: string;
  zone: Zone;
  use: { en: string; fr: string };
}

const keys: KeyDef[] = [
  { id: "python", label: "Python", zone: "Data", use: loc("Data processing, ML pipelines, and backend services.", "Traitement de donn?es, pipelines ML et services backend.") },
  { id: "sql", label: "SQL", zone: "Data", use: loc("Querying and structuring relational data.", "Requ?tes et structuration de donn?es relationnelles.") },
  { id: "kafka", label: "Kafka", zone: "Data", use: loc("Event streaming pipelines.", "Pipelines de streaming d'?v?nements.") },
  { id: "spark", label: "Apache Spark", zone: "Data", use: loc("Distributed data processing.", "Traitement distribu? de donn?es.") },
  { id: "sklearn", label: "scikit-learn", zone: "AI", use: loc("Classification, model training, and comparison.", "Classification, entra?nement et comparaison de mod?les.") },
  { id: "tensorflow", label: "TensorFlow", zone: "AI", use: loc("Deep learning experiments and model building.", "Exp?rimentations deep learning et construction de mod?les.") },
  { id: "jupyter", label: "Jupyter", zone: "AI", use: loc("Exploration, notebooks, and model evaluation.", "Exploration, notebooks et ?valuation de mod?les.") },
  { id: "rag", label: "RAG", zone: "AI", use: loc("Retrieval-augmented generation workflows.", "Workflows de g?n?ration augment?e par r?cup?ration.") },
  { id: "gan", label: "GAN", zone: "AI", use: loc("Generative adversarial model experiments.", "Exp?rimentations autour des mod?les g?n?ratifs adversariaux.") },
  { id: "nextjs", label: "Next.js", zone: "Backend", use: loc("Web interfaces and product frontends.", "Interfaces web et frontends produit.") },
  { id: "streamlit", label: "Streamlit", zone: "Backend", use: loc("Validation UIs and data apps.", "Interfaces de validation et apps data.") },
  { id: "plotly", label: "Plotly", zone: "Backend", use: loc("Interactive data visualizations.", "Visualisations de donn?es interactives.") },
  { id: "powerbi", label: "Power BI", zone: "Backend", use: loc("Dashboards and reporting.", "Tableaux de bord et reporting.") },
  { id: "docker", label: "Docker", zone: "DevOps", use: loc("Containerized services and local setups.", "Services conteneuris?s et environnements locaux.") },
  { id: "git", label: "Git", zone: "DevOps", use: loc("Version control and collaboration.", "Versioning et collaboration.") },
  { id: "github", label: "GitHub", zone: "DevOps", use: loc("Repositories, reviews, and project hosting.", "D?p?ts, revues et h?bergement de projets.") },
  { id: "docs", label: "Tech Docs", zone: "DevOps", use: loc("READMEs, reports, and project handoff notes.", "READMEs, rapports et notes de passation projet.") },
];

const proofTerms: Record<string, string[]> = {
  python: ["Python"],
  sql: ["SQL / MySQL", "MySQL"],
  plotly: ["Plotly"],
  powerbi: ["Power BI"],
  sklearn: ["scikit-learn"],
  tensorflow: ["TensorFlow"],
  jupyter: ["notebook"],
  rag: ["semantic search", "RAG", "Qwen2.5-VL"],
  gan: ["GAN"],
  nextjs: ["Next.js"],
  streamlit: ["Streamlit"],
  kafka: ["Kafka"],
  docker: ["Docker"],
  git: ["Git"],
  github: ["GitHub"],
  spark: ["Spark", "PySpark"],
  docs: ["documentation", "report", "README"],
};

function proves(keyId: string, project: Project): boolean {
  const terms = proofTerms[keyId] || [];
  const hay = [...project.stack, ...project.tags, ...project.built.en].join(" ").toLowerCase();
  return terms.some((term) => hay.includes(term.toLowerCase()));
}

const zones: Zone[] = ["Data", "AI", "Backend", "DevOps"];

export default function Toolkit({ onSelectProject }: { onSelectProject: (id: string) => void }) {
  const { pick } = useI18n();
  const sectionRef = useRef<HTMLElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState(keys[0].id);
  const [pressedId, setPressedId] = useState<string | null>(null);
  const [dropped, setDropped] = useState(false);
  const [typed, setTyped] = useState("");
  const [rgb, setRgb] = useState(false);
  const [score, setScore] = useState(0);
  const [targetId, setTargetId] = useState<string>(keys[3].id);
  useEditorialReveal(sectionRef);

  const active = keys.find((k) => k.id === activeId) ?? keys[0];
  const proofs = useMemo(() => editorialProjects.filter((p) => proves(active.id, p)), [active.id]);
  const target = keys.find((k) => k.id === targetId) ?? keys[0];

  const pickTarget = (avoid?: string) => {
    const pool = keys.filter((k) => k.id !== avoid);
    setTargetId(pool[Math.floor(Math.random() * pool.length)].id);
  };

  useEffect(() => {
    if (prefersReducedMotion()) { setDropped(true); return; }
    const root = sectionRef.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".kbd3d__key",
        { y: -40, opacity: 0, scale: 0.96 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.45,
          stagger: 0.04,
          ease: "power2.out",
          scrollTrigger: { trigger: boardRef.current, start: "top 82%", once: true },
          onStart: () => setDropped(true),
        },
      );
    }, root);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || (e.target as HTMLElement | null)?.isContentEditable) return;
      const char = e.key.length === 1 ? e.key.toUpperCase() : "";
      if (!char) return;
      const next = (typed + char).slice(-5);
      setTyped(next);
      if (next === "ZAKEN") {
        setRgb((v) => {
          const on = !v;
          if (on) {
            setScore(0);
            setTargetId(keys[Math.floor(Math.random() * keys.length)].id);
          }
          return on;
        });
      }

      const match = keys.find((k) => k.label.toUpperCase().startsWith(char) || k.id.toUpperCase().startsWith(char));
      if (match) {
        setActiveId(match.id);
        setPressedId(match.id);
        window.setTimeout(() => setPressedId((current) => (current === match.id ? null : current)), 140);
        if (rgb && match.id === targetId) {
          setScore((s) => s + 1);
          pickTarget(match.id);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [typed, rgb, targetId]);

  const onKeyPress = (k: KeyDef) => {
    setActiveId(k.id);
    setPressedId(k.id);
    if (rgb && k.id === targetId) {
      setScore((s) => s + 1);
      pickTarget(k.id);
    }
  };

  const openProof = (id: string) => onSelectProject(id);

  const onMove = (e: { clientX: number; clientY: number }) => {
    const root = sectionRef.current;
    if (!root) return;
    const r = root.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    root.querySelectorAll<HTMLElement>(".kbd3d__eq").forEach((el, i) => {
      const d = 6 + i * 2;
      el.style.transform = `translate(${x * d}px, ${y * d}px)`;
    });
  };

  return (
    <section id="toolkit" ref={sectionRef} className="kbd3d" aria-labelledby="toolkit-title" onMouseMove={onMove}>
                  <div className="kbd3d__bg" aria-hidden="true">
        <span className="kbd3d__eq" style={{ top: "5%", left: "3%" }}>f(x) = w*x + b</span>
        <span className="kbd3d__eq" style={{ top: "10%", right: "5%" }}>L = sum(y - y_hat)^2</span>
        <span className="kbd3d__eq" style={{ top: "18%", left: "38%" }}>sigma(z) = 1 / (1 + e^-z)</span>
        <span className="kbd3d__eq" style={{ top: "24%", right: "14%" }}>grad L(theta)</span>
        <span className="kbd3d__eq" style={{ top: "32%", left: "6%" }}>E[X] = sum x * p(x)</span>
        <span className="kbd3d__eq" style={{ top: "40%", right: "3%" }}>softmax(zi) = e^zi / sum(e^zj)</span>
        <span className="kbd3d__eq" style={{ top: "48%", left: "2%" }}>P(A|B) = P(B|A)*P(A) / P(B)</span>
        <span className="kbd3d__eq" style={{ top: "56%", right: "16%" }}>dL / dw</span>
        <span className="kbd3d__eq" style={{ top: "62%", left: "18%" }}>||x||2 = sqrt(sum x^2)</span>
        <span className="kbd3d__eq" style={{ top: "68%", right: "6%" }}>theta = theta - lr * grad L</span>
        <span className="kbd3d__eq" style={{ top: "74%", left: "44%" }}>mu = (1/n) * sum xi</span>
        <span className="kbd3d__eq" style={{ top: "80%", right: "28%" }}>Var(X) = E[X^2] - (E[X])^2</span>
        <span className="kbd3d__eq" style={{ bottom: "14%", left: "7%" }}>ReLU(x) = max(0, x)</span>
        <span className="kbd3d__eq" style={{ bottom: "8%", right: "8%" }}>argmin L(theta)</span>
        <span className="kbd3d__eq" style={{ bottom: "20%", left: "52%" }}>cos(a) = (u.v) / (||u|| ||v||)</span>
        <span className="kbd3d__eq" style={{ top: "14%", left: "10%" }}>y = m*x + c</span>
        <span className="kbd3d__eq" style={{ bottom: "30%", right: "4%" }}>H(p) = -sum p(x) log p(x)</span>
        <span className="kbd3d__eq" style={{ top: "86%", left: "5%" }}>accuracy = (TP + TN) / total</span>
      </div>

      <div className="kbd3d__inner">
        <div className="ed-section__head">
          <span className="ed-label">06 — {pick(loc("Toolkit", "Outils"))}</span>
        </div>

        <div className="kbd3d__top">
          <h2 id="toolkit-title" className="kbd3d__title ed-reveal">
            {pick(loc("Tools I use daily.", "Les outils que j'utilise au quotidien."))}
          </h2>
          <div className="kbd3d__status ed-reveal">
            <span className="kbd3d__steam" aria-hidden="true"><i /><i /><i /></span>
            <span className="kbd3d__cup" aria-hidden="true" />
            <span>{pick(loc("currently compiling...", "compilation en cours..."))}</span>
          </div>
        </div>

        <div className="kbd3d__screen" aria-live="polite">
          {rgb ? (
            <>
              <span className="kbd3d__screen-label">PLAYER 1 / {pick(loc("SCORE", "SCORE"))} {score}</span>
              <p className="kbd3d__screen-main">{pick(loc("Press the glowing key:", "Appuie sur la touche lumineuse :"))} <span style={{ color: "#f4b9dc" }}>{target.label}</span></p>
              <div className="kbd3d__screen-sub">
                <span className="ed-label" style={{ color: "#d4b7c7" }}>{pick(loc("Type ZAKEN again to exit. Click or type keys to play.", "Tape ZAKEN encore pour quitter. Clique ou tape les touches pour jouer."))}</span>
              </div>
            </>
          ) : (
            <>
              <span className="kbd3d__screen-label">{active.zone} / {active.label}</span>
              <p className="kbd3d__screen-main">{pick(active.use)}</p>
              <div className="kbd3d__screen-sub">
                {proofs.length > 0 ? (
                  <div className="kbd3d__screen-proof">
                    <span className="ed-label" style={{ color: "#d4b7c7" }}>{pick(loc("Proof", "Preuve"))}:</span>
                    {proofs.map((p) => (
                      <button key={p.id} type="button" className="kbd3d__proof" onClick={() => openProof(p.id)}>
                        {p.title}
                      </button>
                    ))}
                  </div>
                ) : (
                  <span className="ed-label" style={{ color: "#d4b7c7" }}>{pick(loc("Tool from my repo / CV toolkit.", "Outil issu de mon repo / CV."))}</span>
                )}
              </div>
            </>
          )}
        </div>

        <div className="kbd3d__stage">
          {rgb ? <div className="kbd3d__player"><span>Player 1</span><strong>{pick(loc("Key Hunt", "Chasse aux touches"))}</strong><span style={{display:'block',marginTop:'.35rem',color:'#f4b9dc'}}>Score: {score}</span></div> : null}
          <div ref={boardRef} className={`kbd3d__board ${rgb ? "is-rgb" : ""}`}>
            <div className="kbd3d__zones">
              {zones.map((zone) => (
                <div key={zone} className="kbd3d__zone">
                  <span className="kbd3d__zone-label">{zone}</span>
                  <div className="kbd3d__keys">
                    {keys.filter((k) => k.zone === zone).map((k) => (
                      <button
                        key={k.id}
                        type="button"
                        className={`kbd3d__key ${dropped || prefersReducedMotion() ? "is-in" : ""} ${activeId === k.id ? "is-lit" : ""} ${pressedId === k.id ? "is-pressed" : ""} ${rgb && targetId === k.id ? "is-target" : ""}`}
                        onMouseEnter={() => setActiveId(k.id)}
                        onFocus={() => setActiveId(k.id)}
                        onPointerDown={() => onKeyPress(k)}
                        onPointerUp={() => setPressedId(null)}
                        onPointerLeave={() => setPressedId((c) => (c === k.id ? null : c))}
                        aria-pressed={activeId === k.id}
                        aria-label={`${k.label} — ${zone}`}
                      >
                        <span className="kbd3d__key-sub">{zone.slice(0, 1)}</span>
                        <span className="kbd3d__key-label">{k.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="kbd3d__space-row">
              <button
                type="button"
                className={`kbd3d__key kbd3d__key--space ${dropped || prefersReducedMotion() ? "is-in" : ""} ${pressedId === "space" ? "is-pressed" : ""}`}
                onPointerDown={() => { setPressedId("space"); setRgb((v) => !v); }}
                onPointerUp={() => setPressedId(null)}
                onPointerLeave={() => setPressedId((c) => (c === "space" ? null : c))}
                aria-label={pick(loc("Spacebar, Agadir wave", "Barre espace, vague d'Agadir"))}
              >
                <svg className="kbd3d__wave" viewBox="0 0 320 28" aria-hidden="true" focusable="false">
                  <path d="M0 16 C 30 4, 50 28, 80 16 S 130 4, 160 16 S 210 28, 240 16 S 290 4, 320 16" fill="none" stroke="#7b5470" strokeWidth="1.4" />
                  <path d="M0 23 C 30 11, 50 35, 80 23 S 130 11, 160 23 S 210 35, 240 23 S 290 11, 320 23" fill="none" stroke="#ad94a2" strokeWidth="1" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
