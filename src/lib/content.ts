/**
 * Single source of truth for every fact shown on the site.
 * All copy is strictly derived from Kenza's brief -- no invented metrics, dates or employers.
 */

export type Lang = "en" | "fr";

/** A localized string. */
export type L = { en: string; fr: string };
/** A localized list of strings. */
export type LA = { en: string[]; fr: string[] };

export const loc = (en: string, fr: string): L => ({ en, fr });
export const locList = (en: string[], fr: string[]): LA => ({ en, fr });

/* ------------------------------------------------------------------ */
/*  Profile & links                                                    */
/* ------------------------------------------------------------------ */

export const profile = {
  firstName: "Kenza",
  lastName: "AMOURA",
  fullName: "Kenza AMOURA",
  nickname: "Zaken",
  role: loc("AI Engineering Student · Big Data & AI", "Étudiante ingénieure en IA · Big Data & IA"),
  tagline: loc(
    "I turn data into models people can actually use.",
    "Je transforme les données en modèles réellement exploitables.",
  ),
  location: loc("Casablanca / Agadir, Morocco", "Casablanca / Agadir, Maroc"),
  timezone: "GMT+1",
  timeZoneIana: "Africa/Casablanca",
  availability: loc("Available for a PFE internship -- 2027", "Disponible pour un stage PFE -- 2027"),
  /** Replace with the final PDF: public/cv/kenza-amoura-cv.pdf */
  cvUrl: "/cv/kenza-amoura-cv.pdf",
  /** Portrait: 4:5 crop of the provided photo. */
  photoUrl: "/images/profile.jpg",
  /** Social preview image -- replace with a 1200×630 PNG/JPG of your own. */
  ogImage: "/og-image.png",
} as const;

export const socials = {
  github: "https://github.com/akmeonuzraa",
  githubHandle: "akmeonuzraa",
  linkedin: "https://www.linkedin.com/in/kenza-amoura-9b334a1b9/",
  linkedinHandle: "in/kenza-amoura-9b334a1b9",
  instagram: "https://www.instagram.com/kenza_amoura/",
  instagramHandle: "@kenza_amoura",
  email: "kenzaamoura20@gmail.com",
  phone: "+212 689 148 167",
  phoneHref: "tel:+212689148167",
} as const;

/* ------------------------------------------------------------------ */
/*  01 -- What I do                                                     */
/* ------------------------------------------------------------------ */

export type WhatCardId = "data" | "genai" | "software";

export interface WhatCard {
  id: WhatCardId;
  no: string;
  title: L;
  body: L;
  tags: LA;
}

export const whatCards: WhatCard[] = [
  {
    id: "data",
    no: "01",
    title: loc("Data & ML", "Data & ML"),
    body: loc(
      "I collect, clean and analyse data, then build forecasting models that answer real questions.",
      "Je collecte, nettoie et analyse les données, puis je construis des modèles de prévision qui répondent à de vraies questions.",
    ),
    tags: locList(["Collection", "Cleaning", "Analysis", "Forecasting"], ["Collecte", "Nettoyage", "Analyse", "Prévision"]),
  },
  {
    id: "genai",
    no: "02",
    title: loc("Generative AI & NLP", "IA générative & NLP"),
    body: loc(
      "RAG pipelines, semantic search and LLM-powered applications grounded in real documents.",
      "Pipelines RAG, recherche sémantique et applications LLM ancrées dans de vrais documents.",
    ),
    tags: locList(["RAG", "Semantic search", "LLM apps"], ["RAG", "Recherche sémantique", "Applications LLM"]),
  },
  {
    id: "software",
    no: "03",
    title: loc("Software & Delivery", "Logiciel & livraison"),
    body: loc(
      "APIs, Docker and CI/CD -- backend architecture that gets models out of the notebook and into use.",
      "API, Docker et CI/CD -- une architecture backend qui fait sortir les modèles du notebook pour les mettre en service.",
    ),
    tags: locList(["APIs", "Docker", "CI/CD", "Backend"], ["API", "Docker", "CI/CD", "Backend"]),
  },
];

/* ------------------------------------------------------------------ */
/*  02 -- Position / Focus / Previous                                   */
/* ------------------------------------------------------------------ */

export const position = {
  role: loc("AI Engineering Student", "Étudiante ingénieure en IA"),
  program: loc(
    "5-year program · Big Data & AI specialization",
    "Cursus en 5 ans · spécialité Big Data & IA",
  ),
  school: "Universiapolis, École Polytechnique d'Agadir",
  period: "2024–2027",
  status: loc(
    "Looking for a PFE internship in Data Science",
    "À la recherche d'un stage PFE en Data Science",
  ),
};

export const focusAreas: L[] = [
  loc("Data Science", "Data Science"),
  loc("Machine Learning", "Machine Learning"),
  loc("Generative AI", "IA générative"),
  loc("Big Data", "Big Data"),
  loc("Backend Engineering", "Ingénierie backend"),
];

export const previousRoles: { role: L; company: string; location: L }[] = [
  { role: loc("Intern", "Stagiaire"), company: "SOREAD-2M (2M Télévision / Radio 2M)", location: loc("Casablanca", "Casablanca") },
  { role: loc("Intern", "Stagiaire"), company: "OKSER Maroc", location: loc("Casablanca", "Casablanca") },
];

/* ------------------------------------------------------------------ */
/*  03 -- Experience                                                    */
/* ------------------------------------------------------------------ */

export interface ExperienceItem {
  id: string;
  period: string;
  role: L;
  company: string;
  companyNote?: string;
  location: L;
  bullets: LA;
  tech: string[];
  /** Optional small photo strip (paths under /public). */
  photos?: { src: string; alt: L }[];
}

export const experience: ExperienceItem[] = [
  {
    id: "soread",
    period: "07/2026 – 09/2026",
    role: loc("Intern, AI & Software Development", "Stagiaire, IA & développement logiciel"),
    company: "SOREAD-2M",
    companyNote: "2M Télévision / Radio 2M",
    location: loc("Casablanca, Morocco", "Casablanca, Maroc"),
    bullets: locList(
      [
        "Led a team of four interns building a collaborative document management platform with search, KPIs, notifications and traceability.",
        "Designed the data-processing module: PDF/DOCX extraction, cleaning and structuring, classification (TF-IDF, KNN, Random Forest, XGBoost) and multilingual semantic search.",
        "Set up KPI indicators and automated monthly reports.",
        "Acted as lead backend developer on Laravel: middleware architecture, document-management module, authentication and testing.",
      ],
      [
        "Encadré une équipe de quatre stagiaires pour construire une plateforme collaborative de gestion documentaire : recherche, KPI, notifications et traçabilité.",
        "Conçu le module de traitement des données : extraction PDF/DOCX, nettoyage et structuration, classification (TF-IDF, KNN, Random Forest, XGBoost) et recherche sémantique multilingue.",
        "Mis en place les indicateurs KPI et les rapports mensuels automatisés.",
        "Assuré le rôle de développeuse backend lead sur Laravel : architecture middleware, module de gestion documentaire, authentification et tests.",
      ],
    ),
    tech: ["Python", "pandas", "scikit-learn", "SQL / MySQL", "FastAPI", "Docker", "GitHub Actions", "Git", "Laravel", "Next.js"],
    photos: [
      {
        src: "/images/moments/soread-2m-1.jpg",
        alt: loc("SOREAD-2M television studio", "Studio de télévision SOREAD-2M"),
      },
      {
        src: "/images/moments/soread-2m-2.jpg",
        alt: loc("SOREAD-2M set", "Plateau SOREAD-2M"),
      },
      {
        src: "/images/moments/soread-2m-3.jpg",
        alt: loc("Working at SOREAD-2M", "Au travail chez SOREAD-2M"),
      },
    ],
  },
  {
    id: "okser",
    period: "07/2025 – 09/2025",
    role: loc("Intern, Web Development", "Stagiaire, développement web"),
    company: "OKSER Maroc",
    location: loc("Casablanca, Morocco", "Casablanca, Maroc"),
    bullets: locList(
      [
        "Rebuilt the company website (security, gardening, temporary work) with Vite, TypeScript and Tailwind CSS.",
        "Managed version control with Git/GitHub and deployed the site on Netlify.",
        "Verified the new site against the original and restored the project after a machine migration.",
      ],
      [
        "Refondu le site de l'entreprise (sécurité, jardinage, intérim) avec Vite, TypeScript et Tailwind CSS.",
        "Géré le versioning avec Git/GitHub et déployé le site sur Netlify.",
        "Vérifié le nouveau site par rapport à l'original et restauré le projet après une migration de machine.",
      ],
    ),
    tech: ["Vite", "TypeScript", "Tailwind CSS", "Git", "GitHub", "Netlify"],
  },
];

/* ------------------------------------------------------------------ */
/*  04 -- Projects                                                      */
/* ------------------------------------------------------------------ */

export interface Project {
  id: string;
  title: string;
  category: L;
  summary: L;
  cover: string;
  tags: string[];
  links: { repo?: string; demo?: string };
  context: L;
  built: LA;
  stack: string[];
  /** Optional app screenshots shown in the project detail modal. */
  screenshots?: { src: string; alt: L }[];
}

export const projects: Project[] = [
  {
    id: "ged-2m",
    title: "GED-2M",
    category: loc("Enterprise platform · Document management", "Plateforme d'entreprise · Gestion documentaire"),
    summary: loc(
      "Collaborative document management platform built for SOREAD-2M, with search, KPIs, notifications and traceability.",
      "Plateforme collaborative de gestion documentaire conçue pour SOREAD-2M : recherche, KPI, notifications et traçabilité.",
    ),
    cover: "/covers/cover-ged.svg",
    tags: ["Laravel", "Next.js", "Python", "FastAPI"],
    links: { repo: "https://github.com/akmeonuzraa/ged-2m-soread" },
    context: loc(
      "Built during my internship at SOREAD-2M (2M Télévision / Radio 2M) with a team of four interns. I was the lead backend developer on the project.",
      "Réalisée pendant mon stage chez SOREAD-2M (2M Télévision / Radio 2M) avec une équipe de quatre stagiaires. J'étais développeuse backend lead sur le projet.",
    ),
    built: locList(
      [
        "Laravel backend with middleware architecture, a document-management module, authentication and tests.",
        "Data-processing module: PDF/DOCX extraction, cleaning, structuring and classification with TF-IDF, KNN, Random Forest and XGBoost.",
        "Multilingual semantic search over the document base.",
        "KPI indicators and automated monthly reports, with notifications and traceability across the platform.",
      ],
      [
        "Backend Laravel : architecture middleware, module de gestion documentaire, authentification et tests.",
        "Module de traitement des données : extraction PDF/DOCX, nettoyage, structuration et classification avec TF-IDF, KNN, Random Forest et XGBoost.",
        "Recherche sémantique multilingue sur la base documentaire.",
        "Indicateurs KPI et rapports mensuels automatisés, avec notifications et traçabilité sur toute la plateforme.",
      ],
    ),
    stack: ["Laravel", "Next.js", "Python", "FastAPI", "pandas", "scikit-learn", "SQL / MySQL", "Docker", "GitHub Actions", "Git"],
  },
  {
    id: "elaramed",
    title: "elaraMed -- Rare Disease Triage Support",
    category: loc("Machine Learning · NLP · LLM", "Machine Learning · NLP · LLM"),
    summary: loc(
      "A full data pipeline and triage-support model covering 1,606 rare diseases from Orphanet and the WHO.",
      "Un pipeline complet de données et un modèle d'aide au triage couvrant 1 606 maladies rares issues d'Orphanet et de l'OMS.",
    ),
    cover: "/images/projects/elaramed/elaramed-3.jpg",
    tags: ["Python", "scikit-learn", "XGBoost", "FastAPI"],
    links: { repo: "https://github.com/akmeonuzraa/elaraMed" },
    screenshots: [
      {
        src: "/images/projects/elaramed/elaramed-4.jpg",
        alt: loc(
          "elaraMed home page with the symptom selection and prediction panels",
          "Page d'accueil elaraMed avec les panneaux de sélection des symptômes et de prédiction",
        ),
      },
      {
        src: "/images/projects/elaramed/elaramed-3.jpg",
        alt: loc(
          "Symptom selection and prediction results side by side",
          "Sélection des symptômes et résultats de la prédiction côte à côte",
        ),
      },
      {
        src: "/images/projects/elaramed/elaramed-2.jpg",
        alt: loc(
          "3D body view for selecting the painful area",
          "Vue 3D du corps pour sélectionner la zone douloureuse",
        ),
      },
      {
        src: "/images/projects/elaramed/elaramed-1.png",
        alt: loc(
          "Safety questions form before analysing symptoms",
          "Formulaire de questions de sécurité avant l'analyse des symptômes",
        ),
      },
    ],
    context: loc(
      "An end-to-end machine learning project on rare diseases, taken from raw public data to a deployed service.",
      "Un projet de machine learning de bout en bout sur les maladies rares, des données publiques brutes jusqu'au service déployé.",
    ),
    built: locList(
      [
        "Collected, cleaned, analysed and visualised data on 1,606 rare diseases from Orphanet and the WHO.",
        "Compared Random Forest, Naive Bayes, KNN and XGBoost using TF-IDF features and 5-fold cross-validation.",
        "Deployed the triage-support service with FastAPI, Docker and GitHub Actions.",
      ],
      [
        "Collecte, nettoyage, analyse et visualisation de données sur 1 606 maladies rares issues d'Orphanet et de l'OMS.",
        "Comparaison de Random Forest, Naive Bayes, KNN et XGBoost avec des features TF-IDF et une validation croisée en 5 plis.",
        "Déploiement du service d'aide au triage avec FastAPI, Docker et GitHub Actions.",
      ],
    ),
    stack: ["Python", "pandas", "scikit-learn", "XGBoost", "TF-IDF", "FastAPI", "Docker", "GitHub Actions"],
  },
  {
    id: "pneumonia",
    title: "Pneumonia Detection with Deep Learning",
    category: loc("Deep Learning · Computer vision", "Deep Learning · Vision par ordinateur"),
    summary: loc(
      "Chest X-ray classification with transfer learning and Grad-CAM explanations, served through a Streamlit interface.",
      "Classification de radiographies thoraciques par transfert d'apprentissage, avec explications Grad-CAM et interface Streamlit.",
    ),
    cover: "/covers/cover-pneumonia.svg",
    tags: ["PyTorch", "ResNet50", "DenseNet121", "Grad-CAM"],
    links: {},
    context: loc(
      "A deep learning project that classifies chest X-ray images and makes each prediction explainable.",
      "Un projet de deep learning qui classifie des radiographies thoraciques et rend chaque prédiction explicable.",
    ),
    built: locList(
      [
        "Transfer learning with ResNet50 and DenseNet121 in PyTorch.",
        "Grad-CAM explainability to visualise the regions driving each prediction.",
        "Streamlit interface to load an X-ray and read the result.",
      ],
      [
        "Transfert d'apprentissage avec ResNet50 et DenseNet121 sous PyTorch.",
        "Explicabilité Grad-CAM pour visualiser les zones qui influencent chaque prédiction.",
        "Interface Streamlit pour charger une radiographie et lire le résultat.",
      ],
    ),
    stack: ["Python", "PyTorch", "ResNet50", "DenseNet121", "Grad-CAM", "Streamlit"],
  },
  {
    id: "bigdata",
    title: "Hadoop Cluster & Spark Analysis",
    category: loc("Big Data · Distributed computing", "Big Data · Calcul distribué"),
    summary: loc(
      "A containerized Hadoop cluster running MapReduce jobs and PySpark analysis of Spotify trends, ending in a Plotly dashboard and an auto-generated PDF report.",
      "Un cluster Hadoop conteneurisé, des jobs MapReduce et une analyse PySpark des tendances Spotify, jusqu'à un tableau de bord Plotly et un rapport PDF généré automatiquement.",
    ),
    cover: "/covers/cover-bigdata.svg",
    tags: ["Hadoop", "MapReduce", "PySpark", "Plotly"],
    links: {},
    context: loc(
      "A hands-on Big Data project covering storage, distributed processing, analysis and reporting.",
      "Un projet Big Data appliqué couvrant le stockage, le traitement distribué, l'analyse et le reporting.",
    ),
    built: locList(
      [
        "Hadoop cluster deployed with Docker Compose.",
        "MapReduce jobs on HDFS.",
        "Spotify trend analysis with PySpark.",
        "Plotly dashboard and an automatically generated PDF report.",
      ],
      [
        "Cluster Hadoop déployé avec Docker Compose.",
        "Jobs MapReduce sur HDFS.",
        "Analyse des tendances Spotify avec PySpark.",
        "Tableau de bord Plotly et rapport PDF généré automatiquement.",
      ],
    ),
    stack: ["Hadoop", "HDFS", "MapReduce", "Apache Spark", "PySpark", "Docker Compose", "Plotly"],
  },
  {
    id: "3d-tree",
    title: "3D-Tree",
    category: loc("Data visualization · 3D web", "Visualisation de données · Web 3D"),
    summary: loc(
      "Interactive 3D visualization of the hierarchy and cross-pollination between Computer Science and Cultural domains.",
      "Visualisation 3D interactive de la hiérarchie et des croisements entre les domaines informatiques et culturels.",
    ),
    cover: "/covers/cover-3dtree.png",
    tags: ["Three.js", "React", "TypeScript"],
    links: { repo: "https://github.com/akmeonuzraa/3D-Tree" },
    context: loc(
      "An interactive exploration of how Computer Science and Cultural domains overlap.",
      "Une exploration interactive des recoupements entre les domaines informatiques et culturels.",
    ),
    built: locList(
      [
        "Interactive 3D tree representing the hierarchy and cross-domain links.",
        "Built as a web experience with Three.js, React and TypeScript.",
      ],
      [
        "Arbre 3D interactif représentant la hiérarchie et les liens entre domaines.",
        "Développé comme une expérience web avec Three.js, React et TypeScript.",
      ],
    ),
    stack: ["Three.js", "React", "TypeScript"],
  },
  {
    id: "okser",
    title: "OKSER Maroc Website",
    category: loc("Web · Frontend", "Web · Frontend"),
    summary: loc(
      "Corporate website rebuilt with Vite, TypeScript and Tailwind CSS, versioned on GitHub and deployed on Netlify.",
      "Site vitrine refondu avec Vite, TypeScript et Tailwind CSS, versionné sur GitHub et déployé sur Netlify.",
    ),
    cover: "/covers/cover-okser.png",
    tags: ["Vite", "TypeScript", "Tailwind CSS", "Netlify"],
    links: { repo: "https://github.com/akmeonuzraa/Okser_Maroc", demo: "https://okser-maroc-rk37.vercel.app/" },
    context: loc(
      "Built during my internship at OKSER Maroc (Casablanca) to replace the company's existing website.",
      "Réalisé pendant mon stage chez OKSER Maroc (Casablanca) pour remplacer le site existant de l'entreprise.",
    ),
    built: locList(
      [
        "New site covering OKSER's activities: security, gardening and temporary work.",
        "Versioned with Git and GitHub, deployed on Netlify.",
        "Verified against the original site and restored the project after a machine migration.",
      ],
      [
        "Nouveau site couvrant les activités d'OKSER : sécurité, jardinage et intérim.",
        "Versionné avec Git et GitHub, déployé sur Netlify.",
        "Vérifié par rapport au site original et restauré le projet après une migration de machine.",
      ],
    ),
    stack: ["Vite", "TypeScript", "Tailwind CSS", "Git", "GitHub", "Netlify"],
  },
];

/** Smaller repos shown as a compact row under the project grid. */
export const otherRepos: { name: string; language: string }[] = [
  { name: "FoodChain", language: "Dart" },
  { name: "Habit-Tracker", language: "TypeScript" },
  { name: "Gallery-Météo", language: "JavaScript" },
];

/* ------------------------------------------------------------------ */
/*  05 -- Skills                                                        */
/* ------------------------------------------------------------------ */

export type SkillIcon =
  | "database"
  | "brain"
  | "chart"
  | "layers"
  | "terminal"
  | "layout"
  | "users";

export interface SkillGroup {
  id: string;
  icon: SkillIcon;
  title: L;
  items: L[];
  wide?: boolean;
}

const same = (s: string): L => ({ en: s, fr: s });

export const skillGroups: SkillGroup[] = [
  {
    id: "data",
    icon: "database",
    title: loc("Data", "Data"),
    items: [
      same("Python (pandas, NumPy)"),
      same("SQL (MySQL, PostgreSQL)"),
      loc("ETL & automated pipelines", "ETL & pipelines automatisés"),
      same("NoSQL (MongoDB, Neo4j)"),
      same("Supabase"),
    ],
  },
  {
    id: "ml",
    icon: "brain",
    title: loc("ML & analysis", "ML & analyse"),
    items: [
      loc("Statistics", "Statistiques"),
      loc("Supervised learning (Random Forest, XGBoost, KNN)", "Apprentissage supervisé (Random Forest, XGBoost, KNN)"),
      same("scikit-learn"),
      same("PyTorch"),
      same("TensorFlow"),
      loc("Model comparison", "Comparaison de modèles"),
      same("Jupyter"),
    ],
  },
  {
    id: "dashboards",
    icon: "chart",
    title: loc("Dashboards & reporting", "Tableaux de bord & reporting"),
    items: [
      same("Plotly"),
      same("Streamlit"),
      loc("KPI dashboards", "Tableaux de bord KPI"),
      loc("Automated PDF & monthly reports", "Rapports PDF & mensuels automatisés"),
      same("Power BI"),
    ],
  },
  {
    id: "bigdata",
    icon: "layers",
    title: loc("Big Data", "Big Data"),
    items: [same("Apache Spark (PySpark)"), same("Hadoop / HDFS"), same("MapReduce"), same("Kafka")],
  },
  {
    id: "backend",
    icon: "terminal",
    title: loc("Backend & delivery", "Backend & livraison"),
    items: [
      same("FastAPI"),
      same("Laravel"),
      loc("REST APIs", "API REST"),
      same("Docker"),
      same("Git / GitHub (pull requests)"),
      same("GitHub Actions"),
      loc("Technical documentation", "Documentation technique"),
    ],
  },
  {
    id: "frontend",
    icon: "layout",
    title: loc("Frontend", "Frontend"),
    items: [same("React"), same("Next.js"), same("TypeScript"), same("Tailwind CSS")],
  },
  {
    id: "soft",
    icon: "users",
    title: loc("Soft skills", "Savoir-être"),
    wide: true,
    items: [
      loc("Rigor", "Rigueur"),
      loc("Analytical & synthesis skills", "Esprit d'analyse et de synthèse"),
      loc("Curiosity", "Curiosité"),
      loc("Autonomy", "Autonomie"),
      loc("Teamwork", "Travail en équipe"),
      loc("Clear communication with non-technical teams", "Communication claire avec des équipes non techniques"),
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  06 -- Education & certifications                                    */
/* ------------------------------------------------------------------ */

export interface EducationItem {
  id: string;
  period: string;
  degree: L;
  school: string;
  note?: L;
}

export const education: EducationItem[] = [
  {
    id: "universiapolis",
    period: "2024–2027",
    degree: loc("Engineering cycle -- Big Data & AI specialization", "Cycle ingénieur -- spécialité Big Data & IA"),
    school: "Universiapolis, École Polytechnique d'Agadir",
  },
  {
    id: "emsi",
    period: "2022–2024",
    degree: loc("Preparatory cycle", "Cycle préparatoire"),
    school: "EMSI, Casablanca",
  },
  {
    id: "bac",
    period: "2021",
    degree: loc('Baccalaureate in Physical Sciences, French option (BIOF) -- Honors "Mention Bien"', 'Baccalauréat Sciences Physiques, option française (BIOF) -- mention Bien'),
    school: "",
  },
];

export interface Certification {
  name: string;
  provider?: string;
}

export const certifications: Certification[] = [
  { name: "Machine Learning with PySpark: Customer Churn Analysis", provider: "Coursera" },
  { name: "Convolutional Neural Networks" },
  { name: "Deep Learning with PyTorch: Generative Adversarial Network" },
  { name: "AI For Everyone", provider: "DeepLearning.AI" },
  { name: "Using MySQL Database with PHP" },
];

/* ------------------------------------------------------------------ */
/*  07 -- About / quick facts                                           */
/* ------------------------------------------------------------------ */

export const quickFacts: { key: string; value: L }[] = [
  { key: "location", value: loc("Morocco -- open to relocate", "Maroc -- ouverte à déménager") },
  {
    key: "languages",
    value: loc(
      "Arabic & Darija (native) · French (fluent, TCF B2 / C1 Altissia) · English (C1 Altissia)",
      "Arabe & darija (langue maternelle) · Français (courant, TCF B2 / C1 Altissia) · Anglais (C1 Altissia)",
    ),
  },
  {
    key: "interests",
    value: loc("Photography · Weight training · Mathematics", "Photographie · Musculation · Mathématiques"),
  },
  {
    key: "activities",
    value: loc(
      "Enactus Universiapolis -- “Flavors of Souss” · BoostHub 72h hackathon (7-month incubation prize) · FEECRA 2026 -- 1st prize, Best Entrepreneurial Potential · Cortex Network Monitoring",
      "Enactus Universiapolis -- « Flavors of Souss » · Hackathon 72h BoostHub (prix : 7 mois d'incubation) · FEECRA 2026 -- 1er prix, Meilleur potentiel entrepreneurial · Cortex Network Monitoring",
    ),
  },
  { key: "aka", value: loc("Zaken -- what my friends call me", "Zaken -- le surnom que me donnent mes amis") },
];

/** Small photo strip shown in the About section. */
export const moments: { src: string; caption: L }[] = [
  { src: "/images/moments/hackathon-72h.jpg", caption: loc("Hackathon 72h", "Hackathon 72h") },
  { src: "/images/moments/hackathon-72h-2.jpg", caption: loc("Hackathon 72h", "Hackathon 72h") },
  { src: "/images/moments/feecra-2026-1.jpg", caption: loc("FEECRA 2026", "FEECRA 2026") },
  { src: "/images/moments/feecra-2026-2.jpg", caption: loc("1st prize", "1er prix") },
  { src: "/images/moments/feecra-2026-3.jpg", caption: loc("FEECRA 2026", "FEECRA 2026") },
  { src: "/images/moments/sky-sunset.jpg", caption: loc("Sunset", "Coucher") },
  { src: "/images/moments/sky-sunset-2.jpg", caption: loc("Sunset", "Coucher") },
  { src: "/images/moments/sky-moon.jpg", caption: loc("Moon", "Lune") },
  { src: "/images/moments/sky-moonrise.jpg", caption: loc("Moonrise", "Lever de lune") },
  { src: "/images/moments/sky-clouds.jpg", caption: loc("Clouds", "Nuages") },
  { src: "/images/moments/gym.jpg", caption: loc("Gym", "Muscu") },
  { src: "/images/moments/iot.jpg", caption: loc("IoT", "IoT") },
  { src: "/images/moments/iot-2.jpg", caption: loc("IoT", "IoT") },
  { src: "/images/moments/iot-3.jpg", caption: loc("IoT", "IoT") },
  { src: "/images/moments/soread-2m-4.jpg", caption: loc("Radio 2M", "Radio 2M") },
  { src: "/images/moments/soread-2m-5.jpg", caption: loc("2M trucks", "Camions 2M") },
  { src: "/images/moments/soread-2m-6.jpg", caption: loc("2M HQ", "Siège 2M") },
  { src: "/images/moments/soread-2m-7.jpg", caption: loc("Badge", "Badge") },
  { src: "/images/moments/soread-2m-8.jpg", caption: loc("Report", "Rapport") },
  { src: "/images/moments/jee.jpg", caption: loc("JEE", "JEE") },
];

/* ------------------------------------------------------------------ */
/*  Section ids (used by nav / scroll spy)                             */
/* ------------------------------------------------------------------ */

export type SectionId =
  | "what-i-do"
  | "position"
  | "experience"
  | "projects"
  | "skills"
  | "education"
  | "about"
  | "github"
  | "connect"
  | "contact";

export type NavSectionId = "what-i-do" | "experience" | "projects" | "skills" | "about" | "github";

export const navSections: { id: NavSectionId; href: string }[] = [
  { id: "what-i-do", href: "#what-i-do" },
  { id: "experience", href: "#experience" },
  { id: "projects", href: "#projects" },
  { id: "skills", href: "#skills" },
  { id: "about", href: "#about" },
  { id: "github", href: "#github" },
];
