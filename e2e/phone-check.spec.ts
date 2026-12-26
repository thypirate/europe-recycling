import { test, expect } from "@playwright/test";
import {
  compareRates,
  countryByCode,
  formatRate,
} from "../src/data/recycling";

// The "Check it on a phone" case from PROJECT-IMPROVEMENTS.md: open the shared
// link, read the difference without hovering, then switch to Liechtenstein.
// Its missing rate must never produce a numerical gap.
//
// Expected numbers come from the data module, so a data refresh does not
// break this test. The test never calls hover(): the result must be plain
// text on the page.
test("phone: shared link shows the difference and Liechtenstein shows no gap", async ({
  page,
}) => {
  const first = countryByCode("PT");
  const second = countryByCode("ES");
  if (!first || !second) throw new Error("PT and ES must be in the data");
  const result = compareRates(first, second);
  if (result.difference === null) throw new Error("PT and ES must compare");
  const higher =
    first.recyclingRate! > second.recyclingRate!
      ? first.country
      : second.country;

  await page.goto("?compare=PT,ES");

  const compare = page.getByRole("region", { name: "Country comparison" });
  await expect(compare).toBeVisible();

  // Read both rates and the difference straight from the page.
  await expect(
    compare.getByText(formatRate(first.recyclingRate), { exact: true }),
  ).toBeVisible();
  await expect(
    compare.getByText(formatRate(second.recyclingRate), { exact: true }),
  ).toBeVisible();
  await expect(compare).toContainText(
    `Difference: ${result.difference} percentage points (${higher} is higher).`,
  );

  // Switch the second country to Liechtenstein.
  await compare.getByLabel("Second country").selectOption("LI");

  await expect(compare).toContainText(
    "Difference not shown: Liechtenstein has no municipal recycling rate.",
  );
  await expect(compare.getByText("No data", { exact: true })).toBeVisible();
  // No numerical gap appears in place of the missing rate.
  await expect(compare).not.toContainText("Difference:");
  await expect(compare).not.toContainText("percentage points");
});
