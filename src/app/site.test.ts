import { describe, expect, it } from "vitest";
import { breadcrumbList, jsonLd, publicPageMetadata, publicPaths, siteOrigin } from "./site";

describe("siteOrigin (#412)", () => {
  it("is the production domain Vercel gives every deployment, over https", () => {
    expect(siteOrigin({ VERCEL_PROJECT_PRODUCTION_URL: "fullcar.example" })).toBe("https://fullcar.example");
  });

  it("never is the deployment's own URL: a preview's or a commit's is not the site's", () => {
    expect(
      siteOrigin({ VERCEL_PROJECT_PRODUCTION_URL: "fullcar.example", VERCEL_URL: "fullcar-git-x.vercel.app" }),
    ).toBe("https://fullcar.example");
    expect(siteOrigin({ VERCEL_URL: "fullcar-git-x.vercel.app" })).toBe("http://localhost:3000");
  });

  it("off Vercel, is where `next start` listens, as Next.js itself falls back to", () => {
    expect(siteOrigin({})).toBe("http://localhost:3000");
    expect(siteOrigin({ VERCEL_PROJECT_PRODUCTION_URL: "  " })).toBe("http://localhost:3000");
    expect(siteOrigin({ PORT: "3010" })).toBe("http://localhost:3010");
  });

  it("reads the process's environment by default", () => {
    expect(siteOrigin()).toBe(siteOrigin(process.env));
  });
});

describe("the public pages (#412)", () => {
  it("are the home page, the creation form, the privacy page and the four pages by use, and no event", () => {
    expect(publicPaths).toEqual([
      "/",
      "/nouveau",
      "/confidentialite",
      "/covoiturage-mariage",
      "/covoiturage-sortie-scouts-club",
      "/covoiturage-week-end-ski",
      "/covoiturage-parents-enfants",
    ]);
  });

  it("each names its own path as canonical, resolved against the root layout's metadataBase", () => {
    expect(publicPageMetadata("/")).toEqual({ alternates: { canonical: "/" } });
    expect(publicPageMetadata("/nouveau")).toEqual({ alternates: { canonical: "/nouveau" } });
    expect(publicPageMetadata("/confidentialite")).toEqual({ alternates: { canonical: "/confidentialite" } });
    for (const path of publicPaths) expect(publicPageMetadata(path)).toEqual({ alternates: { canonical: path } });
  });
});

describe("breadcrumbList (seo-landing-pages, A4)", () => {
  const list = breadcrumbList(
    [
      { name: "Accueil", path: "/" },
      { name: "Mariage", path: "/covoiturage-mariage" },
    ],
    "https://fullcar.example",
  );

  it("is a schema.org BreadcrumbList of two items, at positions 1 and 2", () => {
    expect(list["@context"]).toBe("https://schema.org");
    expect(list["@type"]).toBe("BreadcrumbList");
    expect(list.itemListElement.map(({ position, name }) => [position, name])).toEqual([
      [1, "Accueil"],
      [2, "Mariage"],
    ]);
    expect(list.itemListElement.every((item) => item["@type"] === "ListItem")).toBe(true);
  });

  it("gives each item an absolute URL on the origin it is given", () => {
    expect(list.itemListElement.map(({ item }) => item)).toEqual([
      "https://fullcar.example/",
      "https://fullcar.example/covoiturage-mariage",
    ]);
  });

  it("takes the site's origin by default", () => {
    expect(breadcrumbList([{ name: "Accueil", path: "/" }]).itemListElement[0].item).toBe(`${siteOrigin()}/`);
  });
});

describe("jsonLd (seo-landing-pages, A4)", () => {
  it("is JSON that JSON.parse reads back to the value", () => {
    const value = breadcrumbList([{ name: "Accueil", path: "/" }], "https://fullcar.example");
    expect(JSON.parse(jsonLd(value))).toEqual(value);
  });

  it("holds no `<`, so that no text can close the script, and still reads back", () => {
    const value = { name: "</script><script>alert(1)</script> <!-- a < b" };
    const text = jsonLd(value);
    expect(text).not.toContain("<");
    expect(JSON.parse(text)).toEqual(value);
  });
});
