/**
 * The four landing pages by use (seo-landing-pages, epic #1039): their order and their path.
 * Their words are the `Landing.<key>.*` messages; the pages (#1041) and the home links (#1042)
 * read both. Pure: nothing here is rendered.
 */
export const USAGES = [
  { key: "wedding", path: "/covoiturage-mariage" },
  { key: "club", path: "/covoiturage-sortie-scouts-club" },
  { key: "ski", path: "/covoiturage-week-end-ski" },
  { key: "parents", path: "/covoiturage-parents-enfants" },
] as const;

export type Usage = (typeof USAGES)[number]["key"];

/** The five points of « Comment Fullcar s’y prend », in order: `Landing.<usage>.steps.<step>.title|text`. */
export const STEPS = ["first", "second", "third", "fourth", "fifth"] as const;

export type Step = (typeof STEPS)[number];
