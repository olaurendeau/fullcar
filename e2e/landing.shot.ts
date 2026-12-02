import { expect, test } from "@playwright/test";
import { USAGES } from "@/components/landing/usages";

for (const { key, path } of USAGES) {
  test(`landing ${key}`, async ({ page }, testInfo) => {
    const width = testInfo.project.use.viewport?.width;
    await page.goto(path, { waitUntil: "networkidle" });
    // #3, C7.2: no sideways scrolling.
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await page.screenshot({ path: `var/shots/landing-${key}-${width}.png`, fullPage: true });
  });
}
