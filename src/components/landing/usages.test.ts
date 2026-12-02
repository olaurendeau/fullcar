import { describe, expect, it } from "vitest";
import { flattenKeys } from "@/i18n/keys";
import en from "../../../messages/en.json";
import fr from "../../../messages/fr.json";
import { publicPaths } from "@/app/site";
import { STEPS, USAGES } from "./usages";

const LOCALES = { fr, en } as const;

/** What every page has, whatever its use (`Landing.<key>`). */
const COMMON = [
  "create",
  "createNote",
  "problemTitle",
  "howTitle",
  "notDone.title",
  "notDone.text",
  "deleted",
  "othersTitle",
  "home",
  "breadcrumb",
];

/** What each use has of its own (`Landing.<usage>.<key>`), the five points included. */
const PER_USAGE = [
  "title",
  "description",
  "crumb",
  "link",
  "heading",
  "lede",
  "problem",
  ...STEPS.flatMap((step) => [`steps.${step}.title`, `steps.${step}.text`]),
];

/** A message by its full key (`Landing.wedding.title`). */
function message(messages: object, key: string): unknown {
  return key.split(".").reduce<unknown>((at, part) => (at as Record<string, unknown> | undefined)?.[part], messages);
}

/** The words of « Les mots » (docs/design/seo-landing-pages/README.md) that search engines read. */
const SEARCH_WORDS = {
  wedding: {
    title: "Covoiturage pour un mariage : les voitures des invités",
    description:
      "Un mariage loin de tout, des invités de partout : un lien à partager, et chacun voit qui conduit et où il reste des places. Sans compte pour les invités.",
    heading: "Covoiturage pour un mariage",
  },
  club: {
    title: "Covoiturage pour une sortie de club, scouts, association",
    description:
      "Match, camp, sortie de groupe : un lien à envoyer aux familles, chacun voit les voitures et les places libres. Les parents n’ont aucun compte à créer.",
    heading: "Covoiturage pour une sortie de club, de scouts ou d’association",
  },
  ski: {
    title: "Covoiturage pour un week-end au ski : qui conduit, qui monte",
    description:
      "Plusieurs villes de départ, des retours à des heures différentes : un lien, des voitures et des places visibles de tous, aller et retour indépendants.",
    heading: "Covoiturage pour un week-end au ski",
  },
  parents: {
    title: "Covoiturage des enfants : aller seulement, retour seulement",
    description:
      "Entraînement, sortie, anniversaire : des parents conduisent les enfants, parfois à l’aller seulement ou au retour seulement. Un événement, sans compte.",
    heading: "Covoiturage entre parents pour conduire les enfants",
  },
} as const;

/** The two sentences that may name what Fullcar does not do (A9), by language. */
const ALLOWED = {
  fr: ["n’envoie ni rappel ni notification", "ne gère pas le paiement"],
  en: ["sends no reminder or notification", "does not handle payment"],
} as const;

/** What the pages never say (A9): a promise of free, what Fullcar does not do, a competitor. */
const FORBIDDEN = {
  fr: /gratuit|notification|rappel|paiement/i,
  en: /free of charge|for free|notification|reminder|payment/i,
} as const;

const COMPETITORS = ["BlaBlaCar", "Mobicoop", "Karos", "Klaxit", "Covievent", "Covoitribu"];

/** Every message of `Landing` and of `Home.groups`, by full key. */
function wording(locale: keyof typeof LOCALES): Array<[string, string]> {
  return flattenKeys(LOCALES[locale])
    .filter((key) => key.startsWith("Landing.") || key.startsWith("Home.groups."))
    .map((key) => [key, message(LOCALES[locale], key) as string]);
}

describe("the pages by use: their paths (seo-landing-pages)", () => {
  it("are four, distinct, at the root and none under /e/", () => {
    const paths = USAGES.map(({ path }) => path);
    expect(paths).toEqual([
      "/covoiturage-mariage",
      "/covoiturage-sortie-scouts-club",
      "/covoiturage-week-end-ski",
      "/covoiturage-parents-enfants",
    ]);
    expect(new Set(paths).size).toBe(4);
    for (const path of paths) {
      expect(path).toMatch(/^\/[a-z-]+$/);
      expect(path.startsWith("/e/")).toBe(false);
    }
  });

  it("are all public paths, listed in the sitemap after /confidentialite, in the order of USAGES", () => {
    for (const { path } of USAGES) expect(publicPaths as readonly string[]).toContain(path);
    expect(publicPaths.slice(-USAGES.length)).toEqual(USAGES.map(({ path }) => path));
    expect(publicPaths[publicPaths.length - USAGES.length - 1]).toBe("/confidentialite");
  });

  it("keeps the order of « Les mots » and five points per use", () => {
    expect(USAGES.map(({ key }) => key)).toEqual(["wedding", "club", "ski", "parents"]);
    expect(STEPS).toEqual(["first", "second", "third", "fourth", "fifth"]);
  });
});

describe.each(["fr", "en"] as const)("the words of the pages, in %s (A10)", (locale) => {
  it("have exactly the common keys, and for each use its keys and its five points", () => {
    const landing = flattenKeys(LOCALES[locale]).filter((key) => key.startsWith("Landing."));
    const expected = [
      ...COMMON.map((key) => `Landing.${key}`),
      ...USAGES.flatMap(({ key }) => PER_USAGE.map((own) => `Landing.${key}.${own}`)),
    ];
    expect([...landing].sort()).toEqual([...expected].sort());
  });

  it("are all filled", () => {
    for (const [key, value] of wording(locale)) {
      expect(typeof value, key).toBe("string");
      expect(value.trim(), key).not.toBe("");
    }
  });

  it("have the home section « Pour quel groupe ? »", () => {
    expect(flattenKeys(LOCALES[locale]).filter((key) => key.startsWith("Home.groups."))).toEqual([
      "Home.groups.title",
      "Home.groups.intro",
    ]);
  });
});

describe("what a search engine reads, in French (A1, A3)", () => {
  it.each(USAGES.map(({ key }) => key))("%s: title, description and heading are those of « Les mots »", (usage) => {
    for (const field of ["title", "description", "heading"] as const) {
      expect(message(fr, `Landing.${usage}.${field}`)).toBe(SEARCH_WORDS[usage][field]);
    }
  });

  it.each(USAGES.map(({ key }) => key))("%s: title at most 60 characters, description at most 155", (usage) => {
    expect([...(message(fr, `Landing.${usage}.title`) as string)].length).toBeLessThanOrEqual(60);
    expect([...(message(fr, `Landing.${usage}.description`) as string)].length).toBeLessThanOrEqual(155);
  });
});

describe("what a search engine reads, in English (A1)", () => {
  it.each(USAGES.map(({ key }) => key))("%s: title at most 60 characters, description at most 155", (usage) => {
    expect([...(message(en, `Landing.${usage}.title`) as string)].length).toBeLessThanOrEqual(60);
    expect([...(message(en, `Landing.${usage}.description`) as string)].length).toBeLessThanOrEqual(155);
  });
});

describe.each(["fr", "en"] as const)("what the pages never say, in %s (A9)", (locale) => {
  it("make no promise of free, name no notification, reminder or payment but to say Fullcar has none", () => {
    for (const [key, value] of wording(locale)) {
      const rest = ALLOWED[locale].reduce((text, phrase) => text.replaceAll(phrase, ""), value);
      expect(rest, key).not.toMatch(FORBIDDEN[locale]);
    }
  });

  it("use each of the two allowed sentences, so that the rule above is not an empty one", () => {
    const all = wording(locale).map(([, value]) => value).join("\n");
    for (const phrase of ALLOWED[locale]) expect(all).toContain(phrase);
  });

  it("name no competitor", () => {
    for (const [key, value] of wording(locale)) {
      for (const name of COMPETITORS) expect(value.toLowerCase(), key).not.toContain(name.toLowerCase());
    }
  });
});
