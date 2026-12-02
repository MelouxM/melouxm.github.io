// Loads and validates the YAML data files in this folder.
// If you make a typo in a YAML file (missing field, wrong type), the build
// fails with a message pointing at the faulty entry.
//
// Text fields marked `T` below can be a plain string or { en: ..., fr: ... }.
import yaml from "js-yaml";
import { z } from "astro/zod";
import type { Lang } from "../i18n";

import profileRaw from "./profile.yaml?raw";
import newsRaw from "./news.yaml?raw";
import publicationsRaw from "./publications.yaml?raw";
import talksRaw from "./talks.yaml?raw";
import cvEnRaw from "./cv.en.yaml?raw";
import cvFrRaw from "./cv.fr.yaml?raw";

// CORE_SCHEMA keeps dates as plain strings (no timezone surprises).
const load = (raw: string) => yaml.load(raw, { schema: yaml.CORE_SCHEMA });

const parse = <S extends z.ZodTypeAny>(file: string, schema: S, raw: string): z.infer<S> => {
  let data: unknown;
  try {
    data = load(raw);
  } catch (e) {
    throw new Error(`YAML syntax error in src/data/${file}: ${(e as Error).message}`);
  }
  const result = schema.safeParse(data);
  if (!result.success) {
    const issues = result.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n");
    throw new Error(`Invalid data in src/data/${file}:\n${issues}`);
  }
  return result.data;
};

const T = z.union([z.string(), z.object({ en: z.string(), fr: z.string().optional() })]);
const dateStr = z.union([z.string(), z.number()]).transform(String);
const link = z.object({ label: T, url: z.string() });

// ---------------------------------------------------------------- profile
const Profile = z.object({
  name: z.string(),
  title: T,
  affiliation: T,
  photo: z.string(),
  job_search: z.object({ enabled: z.boolean(), headline: T, text: T }),
  bio: z.array(T),
  research_interests: z.array(T).default([]),
  emails: z.array(z.object({ label: T, user: z.string(), domain: z.string() })).default([]),
  links: z.array(z.object({ label: z.string(), icon: z.string(), url: z.string() })).default([]),
  cv_pdf: z.object({ en: z.string(), fr: z.string().optional() }),
});
export const profile = parse("profile.yaml", Profile, profileRaw);

// ------------------------------------------------------------------- news
const News = z.object({
  news_on_home: z.number().default(6),
  events: z
    .array(
      z.object({
        title: T,
        until: dateStr,
        text: T.optional(),
        sessions: z.array(
          z.object({ kind: T, date: T, paper: z.string(), where: T.optional(), url: z.string().optional() })
        ),
      })
    )
    .default([]),
  news: z.array(z.object({ date: dateStr, text: T })).default([]),
});
const newsData = parse("news.yaml", News, newsRaw);
const today = new Date().toISOString().slice(0, 10);
/** Events whose `until` date is not yet past (at build time). */
export const upcomingEvents = newsData.events.filter((e) => e.until >= today);
export const news = [...newsData.news].sort((a, b) => b.date.localeCompare(a.date));
export const newsOnHome = newsData.news_on_home;

// ----------------------------------------------------------- publications
const Version = z.object({
  venue: T,
  short: z.string(),
  year: z.number(),
  kind: z.enum(["conference", "workshop", "journal", "preprint"]),
  // `note` can be one label or a list of labels; normalized to a list.
  note: z.union([T, z.array(T)]).optional().transform((n) => (n === undefined ? [] : Array.isArray(n) ? n : [n])),
  url: z.string().optional(),
  links: z.array(link).default([]),
});
const Publication = z.object({
  id: z.string(),
  title: z.string(),
  authors: z.array(z.string()),
  selected: z.boolean().default(false),
  website: z.string().optional(),
  code: z.string().optional(),
  links: z.array(link).default([]),
  abstract: z.string().optional(),
  versions: z.array(Version).min(1),
});
export type Publication = z.infer<typeof Publication>;
export const publications = parse("publications.yaml", z.array(Publication), publicationsRaw)
  // Newest first by the most recent version's year; YAML order breaks ties.
  .map((p, i) => ({ ...p, year: Math.max(...p.versions.map((v) => v.year)), order: i }))
  .sort((a, b) => b.year - a.year || a.order - b.order);

// ------------------------------------------------------------------ talks
const Talk = z.object({
  kind: z.enum(["talk", "poster"]),
  date: dateStr,
  title: z.string(),
  with: z.string().optional(),
  event: T,
  location: T.optional(),
  url: z.string().optional(),
});
export const talks = parse("talks.yaml", z.array(Talk), talksRaw).sort((a, b) => b.date.localeCompare(a.date));

// --------------------------------------------------------------------- cv
const Entry = z.object({
  dates: z.string(),
  title: z.string(),
  org: z.string(),
  org_url: z.string().optional(),
  location: z.string().optional(),
  intro: z.string().optional(),
  items: z.array(z.string()).default([]),
});
export type CvEntry = z.infer<typeof Entry>;
const NameValue = z.object({ name: z.string(), value: z.string() });
const Cv = z.object({
  experience: z.array(Entry),
  teaching: z.array(Entry),
  education: z.array(Entry),
  service: z.array(z.string()).default([]),
  events: z.array(z.string()).default([]),
  languages: z.array(z.object({ name: z.string(), level: z.string(), detail: z.string().optional() })).default([]),
  skills: z.array(NameValue).default([]),
  interests: z.array(NameValue).default([]),
});
export const cv: Record<Lang, z.infer<typeof Cv>> = {
  en: parse("cv.en.yaml", Cv, cvEnRaw),
  fr: parse("cv.fr.yaml", Cv, cvFrRaw),
};
