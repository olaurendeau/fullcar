import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { USAGES, type Usage } from "@/components/landing/usages";
import type EnMessages from "../messages/en.json";
import type FrMessages from "../messages/fr.json";
import { TAP_TARGET_MIN } from "./fixtures";

/*
 * The four pages by use (seo-landing-pages, epic #1039, task #1041; design docs/design/seo-landing-pages/):
 * what a search engine reads without JavaScript (A1), their breadcrumb (A4), their links (A5), the
 * absence of any third party and cookie (A7), and their tap targets at 360 px (A8). Their words are
 * `Landing.*`, whose search words usages.test.ts pins to « Les mots ».
 */

// Read, not imported: Playwright refuses a JSON import without its attribute (privacy.spec.ts does the same).
const load = (locale: string): unknown => JSON.parse(readFileSync(`messages/${locale}.json`, "utf8"));
const en = load("en") as typeof EnMessages;
const fr = load("fr") as typeof FrMessages;

const LANDING = { fr: fr.Landing, en: en.Landing } as const;

/** The words of one page, in a language. */
const words = (locale: "fr" | "en", usage: Usage) => LANDING[locale][usage];

const crumbs = (page: Page) => page.getByRole("navigation", { name: fr.Landing.breadcrumb });
const others = (page: Page) => page.getByRole("heading", { level: 2, name: fr.Landing.othersTitle });

test.describe("without JavaScript, in French (A1)", () => {
  test.use({ locale: "fr-FR", javaScriptEnabled: false });

  for (const { key, path } of USAGES) {
    test(`${path}: the title, the description, one H1, four H2 and five H3 are in the HTML`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      const own = words("fr", key);
      await expect(page).toHaveTitle(own.title);
      await expect(page.locator('head meta[name="description"]')).toHaveAttribute("content", own.description);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(own.heading);
      await expect(page.getByRole("heading", { level: 2 })).toHaveText([
        fr.Landing.problemTitle,
        fr.Landing.howTitle,
        fr.Landing.notDone.title,
        fr.Landing.othersTitle,
      ]);
      // The five points are the H3 of « Comment Fullcar s’y prend », in order, and the page has no other.
      const points = page.getByRole("list").filter({ has: page.getByRole("heading", { level: 3 }) });
      await expect(points).toHaveCount(1);
      await expect(points.getByRole("heading", { level: 3 })).toHaveText(
        Object.values(own.steps).map(({ title }) => title),
      );
      await expect(page.getByRole("heading", { level: 3 })).toHaveCount(5);
      const order = await page.evaluate(() =>
        [...document.querySelectorAll("h2, ol")].map((node) => (node.tagName === "OL" ? "ol" : node.textContent)),
      );
      expect(order.indexOf("ol")).toBe(order.indexOf(fr.Landing.howTitle) + 1);
    });
  }
});

test.describe("their breadcrumb, in French (A4)", () => {
  test.use({ locale: "fr-FR" });

  for (const { key, path } of USAGES) {
    test(`${path}: one BreadcrumbList of two items, with absolute URLs`, async ({ page }) => {
      await page.goto(path);
      const scripts = page.locator('script[type="application/ld+json"]');
      await expect(scripts).toHaveCount(1);
      const data = JSON.parse((await scripts.textContent()) ?? "");
      expect(data["@context"]).toBe("https://schema.org");
      expect(data["@type"]).toBe("BreadcrumbList");
      expect(data.itemListElement.map(({ position, name }: { position: number; name: string }) => [position, name])).toEqual([
        [1, fr.Landing.home],
        [2, words("fr", key).crumb],
      ]);
      // Absolute, on the site's origin (siteOrigin(), not the test's baseURL): the paths are what we compare.
      const items: string[] = data.itemListElement.map(({ item }: { item: string }) => item);
      expect(new Set(items.map((item) => new URL(item).origin)).size).toBe(1); // absolute, and on one origin
      expect(items.map((item) => new URL(item).pathname)).toEqual(["/", path]);
      // The visible breadcrumb says the same: the current page is the last, and not a link.
      await expect(crumbs(page).getByRole("link")).toHaveText(fr.Landing.home);
      await expect(crumbs(page).locator('[aria-current="page"]')).toHaveText(words("fr", key).crumb);
      await expect(crumbs(page).getByText("›")).toHaveAttribute("aria-hidden", "true");
    });
  }
});

test.describe("their links, in French (A5)", () => {
  test.use({ locale: "fr-FR" });

  for (const { key, path } of USAGES) {
    test(`${path}: two buttons to /nouveau, the three other uses, and the home page by the breadcrumb`, async ({
      page,
    }) => {
      await page.goto(path);
      const create = page.getByRole("link", { name: fr.Landing.create });
      await expect(create).toHaveCount(2);
      for (const link of await create.all()) await expect(link).toHaveAttribute("href", "/nouveau");

      const after = others(page).locator("xpath=following-sibling::ul[1]");
      await expect(after.getByRole("link")).toHaveCount(3);
      const wanted = USAGES.filter((usage) => usage.key !== key);
      await expect(after.getByRole("link")).toHaveText(wanted.map((usage) => words("fr", usage.key).link));
      for (const [index, usage] of wanted.entries()) {
        await expect(after.getByRole("link").nth(index)).toHaveAttribute("href", usage.path);
      }

      await expect(crumbs(page).getByRole("link", { name: fr.Landing.home })).toHaveAttribute("href", "/");
    });
  }
});

test.describe("nothing from elsewhere and no cookie (A7)", () => {
  test.use({ locale: "fr-FR" });

  for (const { path } of USAGES) {
    test(`${path}: every request goes to the site's origin, and no cookie is set`, async ({ page, context, baseURL }) => {
      const origin = new URL(baseURL!).origin;
      const elsewhere: string[] = [];
      page.on("request", (request) => {
        const url = new URL(request.url());
        if (/^https?:$/.test(url.protocol) && url.origin !== origin) elsewhere.push(request.url());
      });
      await page.goto(path, { waitUntil: "networkidle" });
      expect(elsewhere).toEqual([]);
      expect(await context.cookies()).toEqual([]);
    });
  }
});

test.describe("at 360 px (A8)", () => {
  test.use({ locale: "fr-FR", viewport: { width: 360, height: 740 } });

  for (const { path } of USAGES) {
    test(`${path}: no sideways scrolling, and tap targets of 44 px`, async ({ page }) => {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
      const targets = [
        ...(await page.getByRole("link", { name: fr.Landing.create }).all()),
        ...(await others(page).locator("xpath=following-sibling::ul[1]").getByRole("link").all()),
        crumbs(page).getByRole("link", { name: fr.Landing.home }),
      ];
      expect(targets.length).toBe(2 + 3 + 1);
      for (const target of targets) {
        expect((await target.boundingBox())!.height).toBeGreaterThanOrEqual(TAP_TARGET_MIN);
      }
    });
  }
});

test.describe("in English", () => {
  test.use({ locale: "en-GB" });

  test("a page has lang=en, and its H1 and four H2 in English", async ({ page }) => {
    await page.goto(USAGES[0].path);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(words("en", "wedding").heading);
    await expect(page.getByRole("heading", { level: 2 })).toHaveText([
      en.Landing.problemTitle,
      en.Landing.howTitle,
      en.Landing.notDone.title,
      en.Landing.othersTitle,
    ]);
    await expect(page).toHaveTitle(words("en", "wedding").title);
  });
});

test("a path that is none of the four pages answers 404", async ({ request }) => {
  const response = await request.get("/covoiturage-autre");
  expect(response.status()).toBe(404);
});
