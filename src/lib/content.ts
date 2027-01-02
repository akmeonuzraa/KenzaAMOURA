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
  role: loc("Data Engineering · PFE 2027", "Data Engineering · PFE 2027"),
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
    period: "06/2025 – 08/2025",
    role: loc("Intern, Web Development", "Stagiaire, développement web"),
    company: "OKSER Maroc",
    location: loc("Casablanca, Morocco", "Casablanca, Maroc"),
    bullets: locList(
      [
        "Rebuilt the company's website (security, gardening, temporary work) as a static multi-page site with Vite, HTML, CSS and JavaScript (delivered at the client's request; my initial stack choice was Vite + TypeScript + Tailwind CSS).",
        "Managed version control with Git/GitHub and published the site (live demo on Vercel).",
        "Verified the new site against the original and restored the project after a machine migration.",
      ],
      [
        "Refondu le site de l'entreprise (sécurité, jardinage, intérim) en site statique multi-pages avec Vite, HTML, CSS et JavaScript (version livrée à la demande du client ; mon choix initial de stack était Vite + TypeScript + Tailwind CSS).",
        "Géré le versioning avec Git/GitHub et publié le site (démo en ligne sur Vercel).",
        "Vérifié le nouveau site par rapport à l'original et restauré le projet après une migration de machine.",
      ],
    ),
    tech: ["Vite", "HTML", "CSS", "JavaScript", "Git", "GitHub"],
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
  /** Optional video description placed in public/videos (see projectVideo). */
  video?: string;
}

/** Default path for a project's video description under public/videos. */
export const projectVideo = (id: string): string => `/videos/${id}.mp4`;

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
    title: "elaraMed — Rare Disease Triage Support",
    category: loc("Machine Learning · NLP (prototype)", "Machine Learning · NLP (prototype)"),
    summary: loc(
      "A prototype exploring rare-disease orientation: a data pipeline on 1,606 rare diseases (Orphanet/WHO) and a model that predicts a relevant medical specialty — not a disease.",
      "Un prototype explorant l'orientation dans les maladies rares : un pipeline de données sur 1 606 maladies rares (Orphanet/OMS) et un modèle qui prédit une spécialité médicale pertinente — pas une maladie.",
    ),
    cover: "/images/projects/elaramed/elaramed-3.jpg",
    tags: ["Python", "scikit-learn", "XGBoost", "FastAPI"],
    links: { repo: "https://github.com/akmeonuzraa/elaraMed", demo: "https://elara-med.vercel.app" },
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
      "A prototype (end-to-end ML/NLP) on rare diseases: raw public data → model → demo interface. It is an orientation/triage-support experiment, not a diagnostic tool.",
      "Un prototype (ML/NLP de bout en bout) sur les maladies rares : données publiques brutes → modèle → interface démo. C'est une expérimentation d'orientation/aide au triage, pas un outil de diagnostic.",
    ),
    built: locList(
      [
        "Collected, cleaned and explored data on 1,606 rare diseases from Orphanet and the WHO (data-science pipeline in the repo).",
        "Compared Random Forest, Naive Bayes, KNN and XGBoost with TF-IDF features and 5-fold cross-validation (as shown in committed notebook output).",
        "The committed EDA/ML notebook output shows training on simulated data (the unified real dataset file is not produced by the notebooks).",
        "FastAPI service code and a Docker setup are in the repo; a demo UI is deployed on Vercel. Prototype — not a clinical product.",
      ],
      [
        "Collecté, nettoyé et exploré des données sur 1 606 maladies rares issues d'Orphanet et de l'OMS (pipeline data-science dans le repo).",
        "Comparé Random Forest, Naive Bayes, KNN et XGBoost avec des features TF-IDF et une validation croisée en 5 plis (visible dans la sortie des notebooks commitée).",
        "La sortie EDA/ML des notebooks commitée montre un entraînement sur des données simulées (le fichier de dataset réel unifié n'est pas produit par les notebooks).",
        "Le code du service FastAPI et une configuration Docker sont dans le repo ; une interface démo est déployée sur Vercel. Prototype — pas un produit clinique.",
      ],
    ),
    stack: ["Python", "pandas", "scikit-learn", "XGBoost", "TF-IDF", "FastAPI", "Docker"],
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
    id: "smart-video-counter",
    title: "Smart Video Counter",
    category: loc(
      "Computer vision · Offline counting & VLM annotation",
      "Vision par ordinateur · Comptage hors ligne & annotation VLM",
    ),
    summary: loc(
      "Offline computer-vision project that counts objects crossing a line without double-counting tracked objects: YOLO11m + ByteTrack, a deterministic crossing state machine, Qwen2.5-VL pre-labels reviewed in Streamlit, and honest metrics.",
      "Projet de vision par ordinateur hors ligne qui compte les objets franchissant une ligne sans double-compter les objets suivis : YOLO11m + ByteTrack, une machine à états déterministe, des pré-étiquetages Qwen2.5-VL validés dans Streamlit et des métriques transparentes.",
    ),
    cover: "/covers/cover-svc.svg",
    tags: ["Python", "YOLO11m", "ByteTrack", "Qwen2.5-VL", "Streamlit"],
    links: { repo: "https://github.com/akmeonuzraa/smart-video-counter" },
    context: loc(
      "An offline, manifest-driven computer-vision project (AGPL-3.0). Two pipelines share one manifest and file-backed JSON artifacts: detection/tracking with line counting, and VLM pre-labelling with Streamlit validation.",
      "Un projet de vision par ordinateur hors ligne piloté par un manifeste (AGPL-3.0). Deux pipelines partagent un manifeste et des artefacts JSON sur disque : détection/suivi avec comptage par ligne, et pré-étiquetage VLM avec validation Streamlit.",
    ),
    built: locList(
      [
        "Counting pipeline: YOLO11m + ByteTrack with an ML-free line-crossing state machine (hysteresis, segment-bounds checks, interpolated crossings, unique mode with at most one event per track ID and line).",
        "Annotation pipeline: deterministic frame sampling and local Qwen2.5-VL-3B-Instruct strict-JSON box proposals, tolerant parsing, coordinate normalization, provenance and latency logging.",
        "Streamlit validation UI with a canvas box editor (accept / correct / skip) and a count-first, reveal-prediction-later tab; immutable raw proposals and atomic JSON writes.",
        "Honest evaluation: counting WAPE 0.211 and MAE 0.80 objects per (clip, class) on 3 clips / 5 clip-class pairs, annotation precision 1.000 / recall 0.481 / F1 0.650 on 3 reviewed frames, plus per-frame timings (~558.68 ms/frame for YOLO11m on CPU). Count ground truth is AI-assisted; the VLM run was bounded to 1 sampled frame per clip on CPU-only fp32.",
      ],
      [
        "Pipeline de comptage : YOLO11m + ByteTrack avec une machine à états sans ML pour le franchissement de ligne (hystérésis, limites du segment, interpolation, mode unique avec au plus un événement par identifiant de suivi et par ligne).",
        "Pipeline d'annotation : échantillonnage déterministe et propositions de boîtes en JSON strict par Qwen2.5-VL-3B-Instruct en local, parsing tolérant, normalisation des coordonnées, traçabilité et journalisation des latences.",
        "Interface de validation Streamlit avec éditeur de boîtes sur canvas (accepter / corriger / ignorer) et onglet où le comptage manuel précède la révélation de la prédiction ; propositions brutes immuables et écritures JSON atomiques.",
        "Évaluation transparente : WAPE 0.211 et MAE 0.80 objet par (clip, classe) sur 3 clips / 5 paires clip-classe, précision 1.000 / rappel 0.481 / F1 0.650 sur 3 images revues, et mesures par image (~558,68 ms/image pour YOLO11m sur CPU). La vérité-terrain des comptages est assistée par IA ; le passage VLM a été limité à 1 image échantillonnée par clip sur CPU fp32.",
      ],
    ),
    stack: ["Python 3.12", "YOLO11m", "ByteTrack", "Qwen2.5-VL-3B-Instruct", "Streamlit", "OpenCV", "PyTorch", "Pydantic", "Typer"],
  },
  {
    id: "gallery-meteo",
    title: "Gallery-Météo",
    category: loc("Web · Frontend · Weather API", "Web · Frontend · API météo"),
    summary: loc(
      "City photo gallery with real-time weather: search a city, browse its pictures and see the live forecast from OpenWeatherMap. Responsive, deployed on Vercel.",
      "Galerie de photos de villes avec météo en temps réel : cherchez une ville, parcourez ses images et consultez la prévision live d'OpenWeatherMap. Responsive, déployée sur Vercel.",
    ),
    cover: "/covers/cover-gallery-meteo.svg",
    tags: ["React", "JavaScript", "OpenWeatherMap", "Unsplash"],
    links: { repo: "https://github.com/akmeonuzraa/Gallery-M-t-o", demo: "https://gallery-m-t-o.vercel.app" },
    context: loc(
      "A personal web project combining city photography with live weather data: “Your Window to the World's Cities”.",
      "Un projet web personnel mêlant photographie de villes et météo en temps réel : « Your Window to the World's Cities ».",
    ),
    built: locList(
      [
        "City photo gallery with detailed descriptions, discovered by searching for a city name.",
        "Real-time weather fetched from the OpenWeatherMap API, city images served by Unsplash.",
        "Responsive layout for desktop, tablet and mobile, deployed as a static build on Vercel.",
      ],
      [
        "Galerie de photos de villes avec descriptions détaillées, trouvées en tapant le nom d'une ville.",
        "Météo en temps réel récupérée via l'API OpenWeatherMap, images de villes servies par Unsplash.",
        "Mise en page responsive pour desktop, tablette et mobile, déployée en build statique sur Vercel.",
      ],
    ),
    stack: ["React", "JavaScript", "OpenWeatherMap API", "Unsplash API", "CSS", "Vercel"],
  },
  {
    id: "habit-tracker",
    title: "Habit Tracker",
    category: loc("Web · Frontend · Analytics", "Web · Frontend · Analytique"),
    summary: loc(
      "Monochrome habit-tracking app: a monthly check-in grid that turns into a daily progress chart, an overall completion ring and a top-habits ranking — everything saved in the browser.",
      "Application de suivi d'habitudes en noir et blanc : une grille de pointage mensuelle qui se transforme en graphique de progression, un anneau de complétion et un classement des meilleures habitudes — tout enregistré dans le navigateur.",
    ),
    cover: "/covers/cover-habit-tracker.svg",
    tags: ["React", "TypeScript", "Vite", "Tailwind CSS"],
    links: { repo: "https://github.com/akmeonuzraa/Habit-Tracker", demo: "https://habit-tracker-five-gray.vercel.app" },
    context: loc(
      "A personal app built around a strict black-and-white design system: no sign-up, no server — your data lives in the browser and saves the moment you change it.",
      "Une application personnelle construite autour d'un système de design strictement noir et blanc : sans compte ni serveur — vos données vivent dans le navigateur et s'enregistrent dès la modification.",
    ),
    built: locList(
      [
        "Monthly tracker grid grouped by week with one-click check-ins, today's column highlighted and a pinned habit column on mobile.",
        "Analytics row: live daily-progress bar chart, overall completion donut and a ranking of habits by completion rate.",
        "Instant local-storage persistence with a saving/saved indicator, and a monochrome hierarchy built on contrast and weight.",
      ],
      [
        "Grille de pointage mensuelle groupée par semaine avec validation en un clic, colonne du jour mise en avant et colonne des habitudes épinglée sur mobile.",
        "Ligne d'analyse : graphique à barres de progression journalière, anneau de complétion global et classement des habitudes par taux de complétion.",
        "Persistance instantanée dans le stockage local avec indicateur de sauvegarde, et hiérarchie monochrome fondée sur le contraste et le poids.",
      ],
    ),
    stack: ["React 19", "TypeScript", "Vite 6", "Tailwind CSS 4", "lucide-react", "Motion"],
  },
  {
    id: "food-chain",
    title: "FoodChain",
    category: loc("Mobile · Flutter (academic project)", "Mobile · Flutter (projet académique)"),
    summary: loc(
      "Food-delivery e-commerce app in Flutter: a product catalogue streamed from Firestore, a cart with quantities and automatic totals, and order history — with fluid Material 3 animations.",
      "Application mobile e-commerce de livraison de repas en Flutter : un catalogue diffusé en direct depuis Firestore, un panier avec quantités et totaux automatiques, et l'historique des commandes — avec des animations Material 3 fluides.",
    ),
    cover: "/covers/cover-foodchain.svg",
    tags: ["Flutter", "Dart", "Firebase", "Provider"],
    links: { repo: "https://github.com/akmeonuzraa/FoodChain" },
    context: loc(
      "Academic project for the Mobile Technologies module: an e-commerce food-delivery app using dynamic Firebase data instead of static lists, with collaborative Git workflow.",
      "Projet académique du module Technologies Mobiles : une application e-commerce de livraison de repas avec des données Firebase dynamiques au lieu de listes statiques, et un travail collaboratif sur Git.",
    ),
    built: locList(
      [
        "Product catalogue streamed in real time from Cloud Firestore, filtered by category and restaurant.",
        "Cart managed with Provider: add/remove items, quantity updates, automatic totals, persistence and swipe-to-delete.",
        "Screens for home, cart, order history and profile, wired with StreamBuilder and Consumer for live data.",
        "Material 3 UI with advanced widgets: Hero, AnimatedContainer, SlideTransition, FadeTransition and AnimatedSwitcher; Flutter tests and release builds (APK / app bundle).",
      ],
      [
        "Catalogue de produits diffusé en temps réel depuis Cloud Firestore, filtré par catégorie et restaurant.",
        "Panier géré avec Provider : ajout/suppression d'articles, modification des quantités, totaux automatiques, persistance et suppression par glissement.",
        "Écrans d'accueil, de panier, d'historique de commandes et de profil, reliés avec StreamBuilder et Consumer pour des données en direct.",
        "Interface Material 3 avec widgets avancés : Hero, AnimatedContainer, SlideTransition, FadeTransition et AnimatedSwitcher ; tests Flutter et builds de production (APK / app bundle).",
      ],
    ),
    stack: ["Flutter", "Dart", "Firebase", "Cloud Firestore", "Provider", "Material Design 3"],
  },
  {
    id: "okser-website",
    title: "OKSER Maroc Website",
    category: loc("Web · Frontend", "Web · Frontend"),
    summary: loc(
      "Corporate website rebuilt as a static multi-page site with Vite, HTML, CSS and JavaScript (delivered at the client's request). Live demo on Vercel.",
      "Site vitrine refondu en site statique multi-pages avec Vite, HTML, CSS et JavaScript (livré à la demande du client). Démo en ligne sur Vercel.",
    ),
    cover: "/covers/cover-okser.png",
    tags: ["Vite", "HTML", "CSS", "JavaScript"],
    links: { repo: "https://github.com/akmeonuzraa/Okser_Maroc", demo: "https://okser-maroc-rk37.vercel.app/" },
    context: loc(
      "Built during my internship at OKSER Maroc (Casablanca, 06–08/2025) to replace the company's existing website. The final delivered version uses HTML/CSS/JS at the client's request; my initial stack choice was Vite + TypeScript + Tailwind CSS.",
      "Réalisé pendant mon stage chez OKSER Maroc (Casablanca, 06–08/2025) pour remplacer le site existant de l'entreprise. La version finale livrée utilise HTML/CSS/JS à la demande du client ; mon choix initial de stack était Vite + TypeScript + Tailwind CSS.",
    ),
    built: locList(
      [
        "New static multi-page site covering OKSER's activities: security, gardening and temporary work.",
        "Built with Vite, HTML, CSS and JavaScript; versioned with Git/GitHub.",
        "Verified against the original site and restored the project after a machine migration. Live demo deployed on Vercel.",
      ],
      [
        "Nouveau site statique multi-pages couvrant les activités d'OKSER : sécurité, jardinage et intérim.",
        "Construit avec Vite, HTML, CSS et JavaScript ; versionné avec Git/GitHub.",
        "Vérifié par rapport au site original et restauré après une migration de machine. Démo en ligne sur Vercel.",
      ],
    ),
    stack: ["Vite", "HTML", "CSS", "JavaScript", "Git", "GitHub"],
  },
  {
    id: "trucknet",
    title: "TruckNet",
    category: loc("Open-source contribution", "Contribution open source"),
    summary: loc(
      "Contribution on the `kenza` branch of LUZAmaxxp/TruckNet.",
      "Contribution sur la branche `kenza` de LUZAmaxxp/TruckNet.",
    ),
    cover: "",
    tags: ["Contribution", "GitHub"],
    links: { repo: "https://github.com/LUZAmaxxp/TruckNet/tree/kenza" },
    context: loc(
      "Contribution to the TruckNet repository on the `kenza` branch.",
      "Contribution au dépôt TruckNet sur la branche `kenza`.",
    ),
    built: locList(
      ["Contribution on the `kenza` branch of `LUZAmaxxp/TruckNet`."],
      ["Contribution sur la branche `kenza` de `LUZAmaxxp/TruckNet`."],
    ),
    stack: [],
  },
  {
    id: "safedetect",
    title: "SafeDetect",
    category: loc("Open-source contribution", "Contribution open source"),
    summary: loc(
      "Contribution on the `kenza` branch of LUZAmaxxp/SafeDetect.",
      "Contribution sur la branche `kenza` de LUZAmaxxp/SafeDetect.",
    ),
    cover: "",
    tags: ["Contribution", "GitHub"],
    links: { repo: "https://github.com/LUZAmaxxp/SafeDetect/tree/kenza" },
    context: loc(
      "Contribution to the SafeDetect repository on the `kenza` branch.",
      "Contribution au dépôt SafeDetect sur la branche `kenza`.",
    ),
    built: locList(
      ["Contribution on the `kenza` branch of `LUZAmaxxp/SafeDetect`."],
      ["Contribution sur la branche `kenza` de `LUZAmaxxp/SafeDetect`."],
    ),
    stack: [],
  },
];

/** The nine projects in Kenza's own ordered list (7 repos + 2 branch contributions). */
const editorialProjectIds = [
  "trucknet",
  "ged-2m",
  "okser-website",
  "elaramed",
  "smart-video-counter",
  "safedetect",
  "habit-tracker",
  "food-chain",
  "3d-tree",
] as const;

export const editorialProjects: Project[] = editorialProjectIds.map((id) => {
  const found = projects.find((project) => project.id === id);
  if (!found) throw new Error(`Missing editorial project: ${id}`);
  return found;
});

/** Three fixed real numbers; the fourth (GitHub contributions) is live in Numbers.tsx. */
export const editorialStats = [
  { value: "9", label: loc("Projects, including TruckNet & SafeDetect contributions", "Projets, dont les contributions à TruckNet & SafeDetect") },
  { value: "15", label: loc("Courses", "Cours") },
  { value: "1st", label: loc("FEECRA 2026 — Best Entrepreneurial Potential", "FEECRA 2026 — 1er prix, Meilleur potentiel entrepreneurial") },
];

/** Smaller repos shown as a compact row under the project grid. */
export const otherRepos: { name: string; language: string }[] = [];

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

/** 15 courses from Kenza's certification list. */
export const certifications: Certification[] = [
  { name: "Innovation for Entrepreneurs: From Idea to Marketplace", provider: "University of Maryland, College Park" },
  { name: "IBM AI Foundations for Business", provider: "IBM" },
  { name: "Microsoft Cybersecurity Analyst", provider: "Microsoft" },
  { name: "Introduction to Machine Learning: Supervised Learning", provider: "University of Colorado Boulder" },
  { name: "Algorithms, Part I", provider: "Princeton University" },
  { name: "Successful Presentation", provider: "University of Colorado Boulder" },
  { name: "Convolutional Neural Networks", provider: "DeepLearning.AI" },
  { name: "Basics of entrepreneurship: thinking and doing", provider: "ESSEC Business School" },
  { name: "Flutter and Dart: Developing iOS, Android, and Mobile Apps", provider: "IBM" },
  { name: "Deep Learning with PyTorch : Generative Adversarial Network", provider: "Coursera" },
  { name: "Using MySQL Database with PHP", provider: "Coursera" },
  { name: "AI For Everyone", provider: "DeepLearning.AI" },
  { name: "Machine Learning with PySpark: Customer Churn Analysis", provider: "Coursera" },
  { name: "Advanced Java", provider: "LearnKartS" },
  { name: "AWS Cloud Technical Essentials", provider: "Amazon Web Services" },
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
  { src: "/images/moments/soread-2m-1.jpg", caption: loc("SOREAD-2M", "SOREAD-2M") },
  { src: "/images/moments/soread-2m-2.jpg", caption: loc("SOREAD-2M", "SOREAD-2M") },
  { src: "/images/moments/soread-2m-3.jpg", caption: loc("SOREAD-2M", "SOREAD-2M") },
  { src: "/images/moments/soread-2m-4.jpg", caption: loc("Radio 2M", "Radio 2M") },
  { src: "/images/moments/soread-2m-5.jpg", caption: loc("2M trucks", "Camions 2M") },
  { src: "/images/moments/soread-2m-6.jpg", caption: loc("2M HQ", "Siège 2M") },
  { src: "/images/moments/soread-2m-7.jpg", caption: loc("Badge", "Badge") },
  { src: "/images/moments/soread-2m-8.jpg", caption: loc("Report", "Rapport") },
];

/* ------------------------------------------------------------------ */
/*  Section ids (used by nav / scroll spy)                             */
/* ------------------------------------------------------------------ */

export type SectionId =
  | "experience"
  | "projects"
  | "skills"
  | "education"
  | "about"
  | "github"
  | "connect"
  | "contact";

export type NavSectionId = "experience" | "projects" | "skills" | "about" | "github";

export const navSections: { id: NavSectionId; href: string }[] = [
  { id: "experience", href: "#experience" },
  { id: "projects", href: "#projects" },
  { id: "skills", href: "#skills" },
  { id: "about", href: "#about" },
  { id: "github", href: "#github" },
];
