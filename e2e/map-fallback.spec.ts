import { test, expect } from "@playwright/test";
import { formatRate, recyclingData } from "../src/data/recycling";

// Run this test in a browser without WebGL so the 2D fallback is used.
test.use({ launchOptions: { args: ["--disable-webgl"] } });

test("2D map fallback shows every country inside the frame", async ({ page }) => {
  await page.goto("./");

  const map = page.getByRole("region", { name: "2D map" });
  await expect(map).toBeVisible();

  // Outlines are drawn, not only dots.
  await expect(map.locator("path.has-data")).toHaveCount(recyclingData.length);

  // Being in the page is not enough: a dot outside the frame is clipped, so
  // compare each dot with the frame.
  const frame = (await map.locator("svg").boundingBox())!;
  for (const c of recyclingData) {
    const dot = map.getByRole("button", {
      name: `${c.country}: ${formatRate(c.recyclingRate)}`,
      exact: true,
    });
    const box = (await dot.locator("circle").boundingBox())!;
    expect(box.x, c.code).toBeGreaterThanOrEqual(frame.x);
    expect(box.y, c.code).toBeGreaterThanOrEqual(frame.y);
    expect(box.x + box.width, c.code).toBeLessThanOrEqual(frame.x + frame.width);
    expect(box.y + box.height, c.code).toBeLessThanOrEqual(
      frame.y + frame.height,
    );
  }
});

test("2D map opens a country by dot, outline and keyboard", async ({ page }) => {
  await page.goto("./");
  const map = page.getByRole("region", { name: "2D map" });

  const iceland = map.getByRole("button", { name: /^Iceland:/ });
  await iceland.click();
  const panel = page.getByRole("dialog");
  await expect(panel).toHaveAccessibleName("Country details: Iceland");
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();

  await map.getByRole("button", { name: /^Cyprus:/ }).press("Enter");
  await expect(panel).toHaveAccessibleName("Country details: Cyprus");
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();

  // A point inside the outline, away from the dot.
  const spain = map.locator("path.has-data", { hasText: "Spain:" });
  const box = (await spain.boundingBox())!;
  await spain.click({ position: { x: box.width * 0.6, y: box.height * 0.3 } });
  await expect(panel).toHaveAccessibleName("Country details: Spain");
});
