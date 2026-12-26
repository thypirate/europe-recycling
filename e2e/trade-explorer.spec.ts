import { test, expect } from "@playwright/test";
import { WasteTradeArcs } from "../src/data/wasteTrade";
import { matchesFlow, tradeCountryName } from "../src/data/tradeSearch";

// The waste trade explorer lists every shipment flow without the 3D globe.
// Expected values come from the data, so a data refresh does not break this.
const number = (value: number) => value.toLocaleString("en-US");

test("waste trade explorer lists, filters and sorts the flows", async ({ page }) => {
  await page.goto("./");

  const section = page.getByRole("region", { name: "Waste shipments" });
  await expect(section).toBeVisible();

  const rows = section.locator("tbody tr");
  await expect(rows).toHaveCount(WasteTradeArcs.length);

  // Sorting by not-allocated amount puts the largest one first.
  const top = [...WasteTradeArcs].sort(
    (a, b) => b.notAllocatedTonnes - a.notAllocatedTonnes,
  )[0];
  await section.getByLabel("Sort by").selectOption("not-allocated-desc");
  await expect(rows.first()).toContainText(top.label);
  await expect(rows.first()).toContainText(number(top.notAllocatedTonnes));

  // Filtering by label narrows the list to that flow.
  const search = section.getByLabel("Search flows");
  await search.fill(top.label);
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText(number(top.tonnes));

  // A country name finds the flows from and to that country.
  const name = tradeCountryName(top.from);
  const matches = WasteTradeArcs.filter((arc) => matchesFlow(arc, name));
  await search.fill(name);
  await expect(rows).toHaveCount(matches.length);
  for (const row of await rows.all()) await expect(row).toContainText(name);

  // Clearing the filter restores all flows.
  await search.fill("");
  await expect(rows).toHaveCount(WasteTradeArcs.length);
});
