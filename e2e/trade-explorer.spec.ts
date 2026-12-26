import { test, expect } from "@playwright/test";

// The waste trade explorer lists every shipment flow without the 3D globe.
// It must show all 40 flows, let the visitor filter them, and sort them.
test("waste trade explorer lists, filters and sorts the flows", async ({ page }) => {
  await page.goto("./");

  const section = page.getByRole("region", { name: "Waste shipments" });
  await expect(section).toBeVisible();

  const rows = section.locator("tbody tr");
  await expect(rows).toHaveCount(40);

  // Sorting by not-allocated amount puts BE -> NL first.
  await section.getByLabel("Sort by").selectOption("not-allocated-desc");
  await expect(rows.first()).toContainText("BE → NL");
  await expect(rows.first()).toContainText("11,354");

  // Filtering by text narrows the list and keeps the matching flow.
  await section.getByLabel("Search flows").fill("BE → NL");
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText("BE → NL");
  await expect(rows.first()).toContainText("3,389,168");

  // A country name finds the flows from and to that country.
  await section.getByLabel("Search flows").fill("Belgium");
  await expect(rows).not.toHaveCount(0);
  for (const row of await rows.all()) await expect(row).toContainText("Belgium");

  // Clearing the filter restores all 40 flows.
  await section.getByLabel("Search flows").fill("");
  await expect(rows).toHaveCount(40);
});
