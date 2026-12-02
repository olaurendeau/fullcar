import type { Metadata } from "next";

/**
 * The site's origin, for the sitemap, robots.txt and the canonical URLs (#412). On Vercel, the
 * production domain Vercel sets on every deployment (`VERCEL_PROJECT_PRODUCTION_URL`, the one
 * Next.js itself takes for production): never a preview's nor a commit's URL. Elsewhere, where
 * `next start` listens, as Next.js falls back to.
 */
export function siteOrigin(env: Readonly<Record<string, string | undefined>> = process.env): string {
  const domain = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  return domain ? `https://${domain}` : `http://localhost:${env.PORT?.trim() || 3000}`;
}

/** The pages a search engine may list (#412). An event's are reached by their link only. */
export const publicPaths = [
  "/",
  "/nouveau",
  "/confidentialite",
  // The pages by use (seo-landing-pages), in the order of `USAGES`: usages.test.ts checks it.
  "/covoiturage-mariage",
  "/covoiturage-sortie-scouts-club",
  "/covoiturage-week-end-ski",
  "/covoiturage-parents-enfants",
] as const;
export type PublicPath = (typeof publicPaths)[number];

/** A public page's own metadata: its canonical URL, against the root layout's `metadataBase`. */
export function publicPageMetadata(path: PublicPath): Metadata {
  return { alternates: { canonical: path } };
}

/** One step of a breadcrumb: its words and the path of its page. */
export type Crumb = { name: string; path: PublicPath };

/** The schema.org `BreadcrumbList` of a page (seo-landing-pages, A4): absolute URLs, positions from 1. */
export function breadcrumbList(items: readonly Crumb[], origin: string = siteOrigin()) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(({ name, path }, index) => ({
      "@type": "ListItem" as const,
      position: index + 1,
      name,
      item: new URL(path, origin).href,
    })),
  };
}

/**
 * A value as the text of a `<script type="application/ld+json">`: JSON in which every `<` is
 * written `\u003c`, so that no text, `</script>` included, can close the script. It reads back
 * to the same value through `JSON.parse`.
 */
export function jsonLd(value: unknown): string {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}
