import { test, expect } from "@playwright/test";
import {
  compareRates,
  formatRate,
  ranked,
  recyclingData,
} from "../src/data/recycling";

// The "Check it on a phone" case from PROJECT-IMPROVEMENTS.md: open a shared
// link and read the difference without hovering. A missing rate must never
// produce a numerical gap.
//
// Countries and expected numbers come from the data module, so a data refresh
// does not break these tests. They never call hover(): the result must be plain
// text on the page.

// Two countries with the same data year and different rates.
const first = ranked[0];
const second = ranked.find((c) => c.recyclingRate !== first.recyclingRate)!;

test("phone: shared link shows the difference", async ({ page }) => {
  const { difference } = compareRates(first, second);
  await page.goto(`?compare=${second.code},${first.code}`);

  const compare = page.getByRole("region", { name: "Country comparison" });
  await expect(compare).toBeVisible();

  // Read both rates and the difference straight from the page.
  for (const c of [first, second])
    await expect(
      compare.getByText(formatRate(c.recyclingRate), { exact: true }),
    ).toBeVisible();
  // ranked runs from high to low, so the first country is higher.
  await expect(compare).toContainText(
    `Difference: ${difference} percentage points (${first.country} is higher).`,
  );
});

test("phone: a country without a rate shows no gap", async ({ page }) => {
  const missing = recyclingData.find((c) => c.recyclingRate === null);
  test.skip(!missing, "every country has a rate in the current data");

  await page.goto(`?compare=${first.code},${second.code}`);
  const compare = page.getByRole("region", { name: "Country comparison" });
  await compare.getByLabel("Second country").selectOption(missing!.code);

  await expect(compare).toContainText(
    `Difference not shown: ${missing!.country} has no municipal recycling rate.`,
  );
  await expect(compare.getByText("No data", { exact: true })).toBeVisible();
  // No numerical gap appears in place of the missing rate.
  await expect(compare).not.toContainText("Difference:");
  await expect(compare).not.toContainText("percentage points");
});
