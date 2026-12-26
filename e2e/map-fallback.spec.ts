import { test, expect } from "@playwright/test";

// Run this test in a browser without WebGL so the 2D fallback is used.
test.use({ launchOptions: { args: ["--disable-webgl"] } });

test("2D map fallback shows country dots without WebGL", async ({ page }) => {
  await page.goto("./");

  const map = page.getByRole("region", { name: "2D map" });
  await expect(map).toBeVisible();

  // The flat map has one dot per country.
  await expect(map.locator("svg circle")).toHaveCount(31);

  // Clicking a dot opens the country details panel.
  await map.locator("svg circle").first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
});