// Languages, interface strings and translation helpers.
// Page *content* lives in src/data/*.yaml; this file only holds the
// fixed interface labels (menu, section titles, buttons...).

export const LANGS = ["en", "fr"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "en";

/** A YAML text field: either a plain string (same in all languages) or {en, fr}. */
export type T = string | { en: string; fr?: string };

/** Pick the right language from a text field (falls back to English). */
export const tr = (value: T | undefined, lang: Lang): string => {
  if (value === undefined) return "";
  if (typeof value === "string") return value;
  return value[lang] ?? value.en;
};

/** "/cv" + fr → "/fr/cv";  "/fr/cv" + en → "/cv". */
export const localePath = (path: string, lang: Lang): string => {
  const bare = path.replace(/^\/fr(?=\/|$)/, "") || "/";
  if (lang === DEFAULT_LANG) return bare;
  return bare === "/" ? `/${lang}/` : `/${lang}${bare}`;
};

export const ui = {
  en: {
    "nav.about": "About",
    "nav.publications": "Publications",
    "nav.cv": "CV",
    "home.about": "About me",
    "home.news": "News",
    "home.selected": "Selected publications",
    "home.allPubs": "All publications →",
    "home.email": "Email",
    "home.cvPdf": "CV (PDF)",
    "pubs.title": "Publications",
    "pubs.talks": "Talks & posters",
    "pubs.talk": "Talk",
    "pubs.poster": "Poster",
    "pubs.with": "with",
    "pub.project": "Project page",
    "pub.code": "Code",
    "pub.abstract": "Abstract",
    "pub.equal": "Equal contribution",
    "cite.in": "In",
    "cite.alsoIn": "Also in",
    "cv.title": "Curriculum Vitae",
    "cv.pdf.en": "CV (English, PDF)",
    "cv.pdf.fr": "CV (French, PDF)",
    "cv.experience": "Experience",
    "cv.teaching": "Teaching",
    "cv.education": "Education",
    "cv.publications": "Publications",
    "cv.papers": "Conference and journal papers",
    "cv.preprints": "Preprints",
    "cv.talks": "Talks",
    "cv.posters": "Posters",
    "cv.service": "Academic service",
    "cv.events": "Scientific events",
    "cv.languages": "Languages",
    "cv.skills": "Technical skills",
    "cv.interests": "Personal interests",
    "theme.toggle": "Toggle light/dark theme",
    "lang.switch": "Version française",
    "photo.alt": "Photo of",
    "footer.built": "Built with",
    "footer.template": "based on the",
    "footer.templateEnd": " template.",
    "404.text": "The page you're looking for couldn't be found.",
    "404.home": "Home",
  },
  fr: {
    "nav.about": "Accueil",
    "nav.publications": "Publications",
    "nav.cv": "CV",
    "home.about": "À propos",
    "home.news": "Actualités",
    "home.selected": "Publications choisies",
    "home.allPubs": "Toutes les publications →",
    "home.email": "E-mail",
    "home.cvPdf": "CV (PDF)",
    "pubs.title": "Publications",
    "pubs.talks": "Présentations et posters",
    "pubs.talk": "Exposé",
    "pubs.poster": "Poster",
    "pubs.with": "avec",
    "pub.project": "Page du projet",
    "pub.code": "Code",
    "pub.abstract": "Résumé (en anglais)",
    "pub.equal": "Contribution égale",
    "cite.in": "Dans",
    "cite.alsoIn": "Également dans",
    "cv.title": "Curriculum Vitae",
    "cv.pdf.en": "CV (anglais, PDF)",
    "cv.pdf.fr": "CV (français, PDF)",
    "cv.experience": "Expérience",
    "cv.teaching": "Enseignement",
    "cv.education": "Études",
    "cv.publications": "Publications",
    "cv.papers": "Articles de conférence et de revue",
    "cv.preprints": "Prépublications",
    "cv.talks": "Présentations",
    "cv.posters": "Posters",
    "cv.service": "Responsabilités",
    "cv.events": "Évènements scientifiques",
    "cv.languages": "Langues",
    "cv.skills": "Compétences techniques",
    "cv.interests": "Loisirs",
    "theme.toggle": "Basculer thème clair/sombre",
    "lang.switch": "English version",
    "photo.alt": "Photo de",
    "footer.built": "Construit avec",
    "footer.template": "à partir du modèle",
    "footer.templateEnd": ".",
    "404.text": "La page demandée est introuvable.",
    "404.home": "Accueil",
  },
} as const;

export type UiKey = keyof (typeof ui)["en"];
export const t = (lang: Lang, key: UiKey): string => ui[lang][key] ?? ui.en[key];

const MONTHS = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  fr: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."],
};

/** "2026-03-17" or "2026-03" → "Mar 2026" / "mars 2026"; "2025" → "2025". */
export const formatMonth = (d: string, lang: Lang) => {
  const [y, m] = d.split("-");
  return m ? `${MONTHS[lang][Number(m) - 1]} ${y}` : y;
};

/** "2026-03-17" → "Mar 17, 2026" / "17 mars 2026". */
export const formatDay = (d: string, lang: Lang) => {
  const [y, m, day] = d.split("-");
  if (!day) return formatMonth(d, lang);
  const month = MONTHS[lang][Number(m) - 1];
  return lang === "fr" ? `${Number(day)} ${month} ${y}` : `${month} ${Number(day)}, ${y}`;
};

/** user "maxime.meloux", domain "example.fr" → "maxime [dot] meloux [at] example [dot] fr". */
export const obfuscateEmail = (user: string, domain: string) =>
  `${user} [at] ${domain}`.replaceAll(".", " [dot] ");
