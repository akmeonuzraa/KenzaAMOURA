import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Lang } from "./content";

/* ------------------------------------------------------------------ */
/*  UI copy (EN + FR) -- checked against the EN shape by the compiler   */
/* ------------------------------------------------------------------ */

const en = {
  meta: {
    title: "Kenza AMOURA -- AI Engineering Student · Big Data & AI",
    description:
      "Portfolio of Kenza AMOURA, AI Engineering Student specializing in Big Data & AI. Data Science, Machine Learning and Generative AI projects. Available for a PFE internship in Data Science -- 2027.",
    ogLocale: "en_US",
  },
  skip: "Skip to content",
  nav: {
    experience: "Experience",
    projects: "Projects",
    skills: "Skills",
    about: "About",
    github: "GitHub",
    contact: "Contact",
    openMenu: "Open navigation menu",
    closeMenu: "Close navigation menu",
    primary: "Primary",
    mobile: "Mobile",
    home: "back to top",
  },
  theme: { toLight: "Switch to light theme", toDark: "Switch to dark theme" },
  lang: { label: "Language", en: "English", fr: "Français" },
  hero: {
    contact: "Contact me",
    cv: "Download CV",
    github: "View GitHub",
    portraitAlt: "Portrait of Kenza Amoura",
    localTime: "Local time",
    socials: "Profiles",
  },
  marquee: {
    label: "Focus areas",
    items: ["Data Science", "Machine Learning", "Generative AI", "Big Data"],
  },
  experience: {
    eyebrow: "Experience",
    title: "Internships where I shipped real work.",
    intro:
      "Two internships, two different worlds -- from backend architecture and AI pipelines to a company website.",
    stack: "Stack",
  },
  projects: {
    eyebrow: "Projects",
    title: "Selected work.",
    intro: "Nine projects across data science, generative AI, computer vision, mobile and software engineering, including contributions to TruckNet and SafeDetect.",
    viewDetails: "View details",
    details: "Details",
    repo: "Repository",
    viewRepo: "View repository",
    demo: "Live demo",
    close: "Close project details",
    video: "Video description",
    videoPending: "Video description coming soon",
    videoPendingNote: "A short walkthrough of this project is on its way.",
    context: "Context",
    built: "What I built",
    screenshots: "Screenshots",
    stack: "Stack",
    otherRepos: "Other repositories",
    otherReposNote: "A few smaller repos on GitHub.",
    opensNewTab: "opens in a new tab",
    jungle: {
      scrollHint: "Scroll to follow the path · click an animal or sign",
      quality: "Quality",
      low: "Low",
      high: "High",
      fx: "FX",
      fxLevels: { subtle: "Subtle", cinematic: "Cinematic", vivid: "Vivid" },
      view2d: "2D view",
      loading: "Growing the forest…",
      fallbackNote: "3D view is unavailable here — here is the full project grid.",
      stop: "Stop",
      indexTitle: "Project index",
      indexNote: "Every project, also available without the 3D path.",
      animals: { tiger: "Tiger", gazelle: "Gazelle", fox: "Fox", elephant: "Elephant" },
      nearStop: "At this stop",
      openCard: "Watch video & open card",
    },
  },
  skills: {
    eyebrow: "Skills",
    title: "The toolkit I work with.",
    intro: "Tools I use day to day, grouped by where they fit in a project.",
  },
  education: {
    eyebrow: "Education & certifications",
    title: "Foundations, in order.",
    intro: "The path that led me to Big Data & AI -- and the certifications I earned along the way.",
    educationLabel: "Education",
    certLabel: "Certifications",
  },
  about: {
    eyebrow: "About",
    title: "Maths first. Then everything data.",
    intro: "A little more about who I am beyond the CV.",
    paragraphs: [
      "I'm a Big Data & AI engineering student, passionate about mathematics since childhood. I'm versatile across data science, machine learning, generative AI and software development -- and I like understanding the data first, then building the models that make it useful.",
      "For me, a result only matters if it's actionable. What drives me is taking data from collection and cleaning through statistical analysis and forecasting models to monitoring dashboards, automated reports and deployment.",
      "That's the kind of work I'm looking for in a PFE internship. I've already shipped data and AI solutions in a company setting at SOREAD-2M, while leading a team of four.",
    ],
    factsTitle: "Quick facts",
    fileLabel: "profile.json",
    location: "Location",
    languages: "Languages",
    interests: "Interests",
    activities: "Activities",
    aka: "aka",
  },
  github: {
    eyebrow: "GitHub",
    title: "What I build on GitHub.",
    intro:
      "Live data from the GitHub API for @akmeonuzraa -- repositories, top languages and the last year of contributions.",
    repos: "Public repos",
    followers: "Followers",
    following: "Following",
    year: "Contributions · 12 months",
    latest: "Latest repositories",
    topLangs: "Top languages",
    bySize: "Share by repository size",
    updated: "Updated",
    contributions: "Contributions",
    contributionSummary: "Contribution calendar for the last 12 months",
    contribEmpty: "No public contributions recorded in the last 12 months.",
    contribTooltip: "{count} contributions · {date}",
    contribTooltipOne: "{count} contribution · {date}",
    less: "Less",
    more: "More",
    loading: "Fetching live GitHub stats…",
    errorTitle: "GitHub data is taking a break.",
    errorBody:
      "The live API didn't answer -- usually a rate limit or a network hiccup. You can still browse the profile directly.",
    viewProfile: "View GitHub profile",
    viewRepo: "View repository",
    retry: "Try again",
    stars: "stars",
    noDescription: "No description.",
    langNote: "Approximated from repository size",
  },
  connect: {
    eyebrow: "Connect",
    title: "Find me around the web.",
    intro: "The quickest ways to reach me. Email is the fastest.",
    linkedin: "LinkedIn",
    github: "GitHub",
    instagram: "Instagram",
    email: "Email",
    phone: "Phone",
    cv: "CV",
    cvValue: "Download CV (PDF)",
    opensNewTab: "opens in a new tab",
  },
  contact: {
    eyebrow: "Contact",
    title: "Let's build something with data.",
    intro:
      "Open to a PFE internship in Data Science for 2027. Pick the option that fits -- or just say hello.",
    tabsLabel: "Contact options",
    tabs: { hello: "Say hello", call: "Schedule a call", internship: "Internship opportunity" },
    tabIntro: {
      hello: "A question, a project, or just want to connect? Send a message.",
      call: "Propose a slot and I'll confirm by email.",
      internship: "Share the role and I'll get back to you with my CV.",
    },
    fields: {
      name: "Name",
      email: "Email",
      company: "Company",
      companyOptional: "Company (optional)",
      message: "Message",
      role: "Role",
      duration: "Duration",
      date: "Preferred date",
      time: "Preferred time",
      topic: "Topic",
      file: "Attach a file (optional)",
    },
    placeholders: {
      name: "Your name",
      email: "you@example.com",
      company: "Company name",
      message: "A few words about your project, question or opportunity…",
      role: "e.g. Data Science Intern",
      duration: "e.g. 6 months",
      topic: "What would you like to talk about?",
      fileHint: "PDF, DOC, DOCX, PNG or JPG -- max 3 MB",
      fileButton: "Choose a file",
      fileNone: "No file selected",
      fileRemove: "Remove file",
    },
    required: "Required",
    optional: "Optional",
    requiredNote: "Fields marked * are required.",
    submit: { hello: "Send message", call: "Request a call", internship: "Send opportunity" },
    sending: "Sending…",
    successTitle: "Message sent -- thank you!",
    successBody: "I'll get back to you as soon as I can.",
    successReset: "Send another message",
    privacy: "Your details are only used to reply to you.",
    directTitle: "Prefer a direct line?",
    directBody: "Email is the fastest way to reach me.",
    openTo: "Currently open to",
    openToItems: [
      "PFE internship -- 2027",
      "Data Science · Machine Learning · Generative AI",
      "Casablanca, Morocco",
    ],
    errors: {
      name: "Please enter your name.",
      email: "Please enter a valid email address.",
      company: "Please enter the company name.",
      message: "Please write a short message (at least 10 characters).",
      role: "Please enter the role.",
      duration: "Please indicate the duration.",
      topic: "Please add a topic.",
      fileSize: "The file is too large -- 3 MB maximum.",
      fileType: "Accepted formats: PDF, DOC, DOCX, PNG or JPG.",
      fileRead: "The file could not be read. Please try another one.",
      send: "Something went wrong while sending. Please try again, or email me directly.",
      notConfigured: "The form isn't connected yet. Please email me directly at kenzaamoura20@gmail.com.",
      rate: "Too many attempts. Please try again in a few minutes.",
      invalid: "Please check the fields and try again.",
    },
  },
  chat: {
    launcher: "Ask my AI",
    title: "Kenza's AI assistant",
    subtitle: "Answers about her background",
    close: "Close chat",
    greeting:
      "Hi! I'm Kenza's AI assistant. Ask me about her experience, projects, skills or availability for a PFE internship.",
    suggestions: [
      "What did Kenza build at SOREAD-2M?",
      "Which projects use generative AI?",
      "Is Kenza available for a PFE internship in 2027?",
    ],
    input: "Ask about her experience…",
    inputLabel: "Message to the AI assistant",
    send: "Send message",
    thinking: "Thinking…",
    disclaimer: "AI-generated answers -- may contain mistakes.",
    logLabel: "Chat messages",
    you: "You",
    assistant: "AI assistant",
    errors: {
      notConfigured:
        "The AI assistant isn't connected yet. Email me at kenzaamoura20@gmail.com and I'll answer directly.",
      rate: "Too many messages in a row. Give it a minute and try again.",
      empty: "Please write a question first.",
      generic: "Something went wrong on my side. Please try again or email me directly.",
    },
  },
  footer: {
    blurb: "Data Science, Machine Learning and Generative AI -- engineered to be used.",
    explore: "Explore",
    elsewhere: "Elsewhere",
    language: "Language",
    zaken: "aka “Zaken”",
    zakenFound: "Achievement unlocked -- friends call me Zaken.",
    rights: "All rights reserved.",
    backToTop: "Back to top",
    visits: "visits",
    builtTitle: "How this site was built",
    builtText: "I built this site with an AI coding agent. I set the direction: what matters, how it should feel, the design notes, the limits and the real facts about my work. I made the product calls and approved what went live. The agent wrote the code: it planned the work in phases, built the interface and animations, connected the content and data, fixed bugs and ran checks.",
  },
};

type Ui = typeof en;

const fr: Ui = {
  meta: {
    title: "Kenza AMOURA -- Étudiante ingénieure IA · Big Data & IA",
    description:
      "Portfolio de Kenza AMOURA, étudiante ingénieure en Big Data & IA. Projets Data Science, Machine Learning et IA générative. Disponible pour un stage PFE en Data Science -- 2027.",
    ogLocale: "fr_FR",
  },
  skip: "Aller au contenu",
  nav: {
    experience: "Expérience",
    projects: "Projets",
    skills: "Compétences",
    about: "À propos",
    github: "GitHub",
    contact: "Contact",
    openMenu: "Ouvrir le menu de navigation",
    closeMenu: "Fermer le menu de navigation",
    primary: "Navigation principale",
    mobile: "Navigation mobile",
    home: "retour en haut",
  },
  theme: { toLight: "Passer au thème clair", toDark: "Passer au thème sombre" },
  lang: { label: "Langue", en: "English", fr: "Français" },
  hero: {
    contact: "Me contacter",
    cv: "Télécharger le CV",
    github: "Voir GitHub",
    portraitAlt: "Portrait de Kenza Amoura",
    localTime: "Heure locale",
    socials: "Profils",
  },
  marquee: {
    label: "Domaines de prédilection",
    items: ["Data Science", "Machine Learning", "IA générative", "Big Data"],
  },
  experience: {
    eyebrow: "Expérience",
    title: "Des stages où j'ai livré du concret.",
    intro:
      "Deux stages, deux univers différents -- de l'architecture backend et des pipelines IA jusqu'au site d'une entreprise.",
    stack: "Stack",
  },
  projects: {
    eyebrow: "Projets",
    title: "Projets sélectionnés.",
    intro: "Neuf projets entre data science, IA générative, vision par ordinateur, mobile et génie logiciel, dont les contributions à TruckNet et SafeDetect.",
    viewDetails: "Voir le détail",
    details: "Détails",
    repo: "Dépôt",
    viewRepo: "Voir le dépôt",
    demo: "Démo en ligne",
    close: "Fermer le détail du projet",
    video: "Vidéo de présentation",
    videoPending: "Vidéo de présentation bientôt disponible",
    videoPendingNote: "Une courte présentation de ce projet arrive bientôt.",
    context: "Contexte",
    built: "Ce que j'ai réalisé",
    screenshots: "Captures d'écran",
    stack: "Stack technique",
    otherRepos: "Autres dépôts",
    otherReposNote: "Quelques projets plus petits sur GitHub.",
    opensNewTab: "s'ouvre dans un nouvel onglet",
    jungle: {
      scrollHint: "Faites défiler sur le sentier · cliquez sur un animal ou un panneau",
      quality: "Qualité",
      low: "Basse",
      high: "Haute",
      fx: "Effets",
      fxLevels: { subtle: "Subtils", cinematic: "Cinéma", vivid: "Vifs" },
      view2d: "Vue 2D",
      loading: "La forêt pousse…",
      fallbackNote: "La vue 3D n'est pas disponible ici — voici la grille complète des projets.",
      stop: "Étape",
      indexTitle: "Index des projets",
      indexNote: "Tous les projets, également accessibles sans le parcours 3D.",
      animals: { tiger: "Tigre", gazelle: "Gazelle", fox: "Renard", elephant: "Éléphant" },
      nearStop: "À cette étape",
      openCard: "Voir la vidéo & la fiche",
    },
  },
  skills: {
    eyebrow: "Compétences",
    title: "Ma boîte à outils.",
    intro: "Les outils que j'utilise au quotidien, regroupés selon leur rôle dans un projet.",
  },
  education: {
    eyebrow: "Formation & certifications",
    title: "Les fondations, dans l'ordre.",
    intro: "Le parcours qui m'a menée au Big Data & IA -- et les certifications obtenues en chemin.",
    educationLabel: "Formation",
    certLabel: "Certifications",
  },
  about: {
    eyebrow: "À propos",
    title: "Les maths d'abord. Puis tout ce qui touche aux données.",
    intro: "Un peu plus sur qui je suis, au-delà du CV.",
    paragraphs: [
      "Je suis étudiante ingénieure en Big Data & IA, passionnée de mathématiques depuis l'enfance. Je suis à l'aise en data science, machine learning, IA générative et développement logiciel -- j'aime comprendre les données d'abord, puis construire les modèles qui les rendent utiles.",
      "Pour moi, un résultat ne compte que s'il est actionnable. Ce qui m'anime : prendre les données depuis la collecte et le nettoyage jusqu'à l'analyse statistique, les modèles de prévision, les tableaux de bord de suivi, l'automatisation des rapports et le déploiement.",
      "C'est ce type de mission que je recherche pour mon stage PFE. J'ai déjà livré des solutions data et IA en entreprise chez SOREAD-2M, tout en encadrant une équipe de quatre personnes.",
    ],
    factsTitle: "En bref",
    fileLabel: "profile.json",
    location: "Localisation",
    languages: "Langues",
    interests: "Centres d'intérêt",
    activities: "Activités",
    aka: "alias",
  },
  github: {
    eyebrow: "GitHub",
    title: "Ce que je construis sur GitHub.",
    intro:
      "Données en direct de l'API GitHub pour @akmeonuzraa -- dépôts, langages principaux et les douze derniers mois de contributions.",
    repos: "Dépôts publics",
    followers: "Followers",
    following: "Abonnements",
    year: "Contributions · 12 mois",
    latest: "Derniers dépôts",
    topLangs: "Langages principaux",
    bySize: "Répartition par taille des dépôts",
    updated: "Mis à jour",
    contributions: "Contributions",
    contributionSummary: "Calendrier des contributions sur les 12 derniers mois",
    contribEmpty: "Aucune contribution publique enregistrée ces 12 derniers mois.",
    contribTooltip: "{count} contributions · {date}",
    contribTooltipOne: "{count} contribution · {date}",
    less: "Moins",
    more: "Plus",
    loading: "Chargement des statistiques GitHub…",
    errorTitle: "Les statistiques GitHub font une petite pause.",
    errorBody:
      "L'API n'a pas répondu -- souvent une limite de requêtes ou un souci réseau. Vous pouvez tout de même consulter le profil directement.",
    viewProfile: "Voir le profil GitHub",
    viewRepo: "Voir le dépôt",
    retry: "Réessayer",
    stars: "étoiles",
    noDescription: "Pas de description.",
    langNote: "Estimation à partir de la taille des dépôts",
  },
  connect: {
    eyebrow: "Contact & réseaux",
    title: "Retrouvez-moi en ligne.",
    intro: "Les moyens les plus rapides de me joindre. L'e-mail reste le plus direct.",
    linkedin: "LinkedIn",
    github: "GitHub",
    instagram: "Instagram",
    email: "E-mail",
    phone: "Téléphone",
    cv: "CV",
    cvValue: "Télécharger le CV (PDF)",
    opensNewTab: "s'ouvre dans un nouvel onglet",
  },
  contact: {
    eyebrow: "Contact",
    title: "Construisons quelque chose avec vos données.",
    intro:
      "Ouverte à un stage PFE en Data Science pour 2027. Choisissez l'option qui vous convient -- ou dites simplement bonjour.",
    tabsLabel: "Options de contact",
    tabs: { hello: "Dire bonjour", call: "Planifier un appel", internship: "Proposition de stage" },
    tabIntro: {
      hello: "Une question, un projet, envie d'échanger ? Écrivez-moi.",
      call: "Proposez un créneau, je confirme par e-mail.",
      internship: "Présentez le poste, je reviens vers vous avec mon CV.",
    },
    fields: {
      name: "Nom",
      email: "E-mail",
      company: "Entreprise",
      companyOptional: "Entreprise (facultatif)",
      message: "Message",
      role: "Poste",
      duration: "Durée",
      date: "Date souhaitée",
      time: "Heure souhaitée",
      topic: "Sujet",
      file: "Joindre un fichier (facultatif)",
    },
    placeholders: {
      name: "Votre nom",
      email: "vous@exemple.com",
      company: "Nom de l'entreprise",
      message: "Quelques mots sur votre projet, votre question ou l'opportunité…",
      role: "ex. Stage Data Science",
      duration: "ex. 6 mois",
      topic: "De quoi souhaitez-vous parler ?",
      fileHint: "PDF, DOC, DOCX, PNG ou JPG -- 3 Mo max",
      fileButton: "Choisir un fichier",
      fileNone: "Aucun fichier sélectionné",
      fileRemove: "Retirer le fichier",
    },
    required: "Obligatoire",
    optional: "Facultatif",
    requiredNote: "Les champs marqués d'un * sont obligatoires.",
    submit: { hello: "Envoyer le message", call: "Demander un appel", internship: "Envoyer la proposition" },
    sending: "Envoi…",
    successTitle: "Message envoyé -- merci !",
    successBody: "Je vous réponds dès que possible.",
    successReset: "Envoyer un autre message",
    privacy: "Vos informations servent uniquement à vous répondre.",
    directTitle: "Vous préférez le direct ?",
    directBody: "L'e-mail est le moyen le plus rapide de me joindre.",
    openTo: "Actuellement ouverte à",
    openToItems: [
      "Stage PFE -- 2027",
      "Data Science · Machine Learning · IA générative",
      "Casablanca, Maroc",
    ],
    errors: {
      name: "Veuillez indiquer votre nom.",
      email: "Veuillez saisir une adresse e-mail valide.",
      company: "Veuillez indiquer le nom de l'entreprise.",
      message: "Veuillez écrire un message de 10 caractères minimum.",
      role: "Veuillez indiquer le poste.",
      duration: "Veuillez préciser la durée.",
      topic: "Veuillez indiquer un sujet.",
      fileSize: "Le fichier est trop volumineux -- 3 Mo maximum.",
      fileType: "Formats acceptés : PDF, DOC, DOCX, PNG ou JPG.",
      fileRead: "Le fichier n'a pas pu être lu. Veuillez en essayer un autre.",
      send: "Une erreur s'est produite. Réessayez ou écrivez-moi directement par e-mail.",
      notConfigured:
        "Le formulaire n'est pas encore connecté. Écrivez-moi directement à kenzaamoura20@gmail.com.",
      rate: "Trop de tentatives. Veuillez réessayer dans quelques minutes.",
      invalid: "Veuillez vérifier les champs et réessayer.",
    },
  },
  chat: {
    launcher: "Mon IA",
    title: "L'assistant IA de Kenza",
    subtitle: "Répond à vos questions sur son parcours",
    close: "Fermer le chat",
    greeting:
      "Bonjour ! Je suis l'assistant IA de Kenza. Posez-moi vos questions sur son expérience, ses projets, ses compétences ou sa disponibilité pour un stage PFE.",
    suggestions: [
      "Qu'a réalisé Kenza chez SOREAD-2M ?",
      "Quels projets utilisent l'IA générative ?",
      "Kenza est-elle disponible pour un stage PFE en 2027 ?",
    ],
    input: "Une question sur son parcours…",
    inputLabel: "Message à l'assistant IA",
    send: "Envoyer le message",
    thinking: "Réflexion…",
    disclaimer: "Réponses générées par IA -- peuvent contenir des erreurs.",
    logLabel: "Messages du chat",
    you: "Vous",
    assistant: "Assistant IA",
    errors: {
      notConfigured:
        "L'assistant IA n'est pas encore connecté. Écrivez-moi à kenzaamoura20@gmail.com, je répondrai directement.",
      rate: "Trop de messages d'affilée. Patientez une minute et réessayez.",
      empty: "Écrivez d'abord une question.",
      generic: "Un problème est survenu de mon côté. Réessayez ou écrivez-moi directement.",
    },
  },
  footer: {
    blurb: "Data Science, Machine Learning et IA générative -- pensés pour être utilisés.",
    explore: "Explorer",
    elsewhere: "Ailleurs",
    language: "Langue",
    zaken: "alias « Zaken »",
    zakenFound: "Succès débloqué -- mes amis m'appellent Zaken.",
    rights: "Tous droits réservés.",
    backToTop: "Haut de page",
    visits: "visites",
    builtTitle: "Comment ce site a été construit",
    builtText: "J’ai construit ce site avec un agent de code IA. J’ai donné la direction : ce qui compte, le ressenti voulu, les notes de design, les limites et les faits réels sur mon travail. J’ai pris les décisions produit et validé ce qui a été mis en ligne. L’agent a écrit le code : il a planifié le travail par phases, construit l’interface et les animations, relié le contenu et les données, corrigé les bugs et lancé les vérifications.",
  },
};

const ui: Record<Lang, Ui> = { en, fr };

/* ------------------------------------------------------------------ */
/*  Provider                                                           */
/* ------------------------------------------------------------------ */

const STORAGE_KEY = "kenza.lang";
const LANGS: Lang[] = ["en", "fr"];

export interface I18nValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Dictionary for the active language. */
  t: Ui;
  /** Resolve a localized value from `content.ts`. */
  pick: <T>(value: { en: T; fr: T }) => T;
  /** BCP-47 locale used for dates and numbers. */
  locale: string;
  languages: Lang[];
}

const I18nContext = createContext<I18nValue | null>(null);

function readInitialLang(): Lang {
  if (typeof window === "undefined") return "en";
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "fr" || saved === "en") return saved;
  } catch {
    /* storage can be blocked -- fall back to default */
  }
  return "en";
}

function setMeta(selector: string, value: string) {
  const el = document.querySelector<HTMLMetaElement>(selector);
  if (el) el.content = value;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readInitialLang);

  const setLang = useCallback((next: Lang) => {
    setLangState(LANGS.includes(next) ? next : "en");
  }, []);

  useEffect(() => {
    const copy = ui[lang];
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* ignore */
    }

    document.title = copy.meta.title;
    setMeta('meta[name="description"]', copy.meta.description);
    setMeta('meta[property="og:title"]', copy.meta.title);
    setMeta('meta[property="og:description"]', copy.meta.description);
    setMeta('meta[property="og:locale"]', copy.meta.ogLocale);
    setMeta('meta[property="og:locale:alternate"]', lang === "fr" ? "en_US" : "fr_FR");
    setMeta('meta[name="twitter:title"]', copy.meta.title);
    setMeta('meta[name="twitter:description"]', copy.meta.description);
  }, [lang]);

  const pick = useCallback(
    <T,>(value: { en: T; fr: T }): T => value[lang],
    [lang],
  );

  const value = useMemo<I18nValue>(
    () => ({
      lang,
      setLang,
      t: ui[lang],
      pick,
      locale: lang === "fr" ? "fr-FR" : "en-US",
      languages: LANGS,
    }),
    [lang, setLang, pick],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  return ctx;
}
