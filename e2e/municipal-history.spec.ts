import { test, expect } from "@playwright/test";
import { breakYears, countryByCode, flagText } from "../src/data/recycling";

test("municipal history slider shows older rates", async ({ page }) => {
  await page.goto("./");

  const select = page.getByLabel("Country and municipal rate");
  await select.selectOption("PT");

  const panel = page.getByRole("dialog", { name: "Country details: Portugal" });
  await expect(panel).toBeVisible();

  const slider = panel.getByRole("slider", { name: "Municipal history year" });
  await expect(slider).toBeVisible();

  // The slider starts on the latest year.
  await expect(panel.getByText(/2024\s*·\s*32\.9%/)).toBeVisible();
  await expect(
    panel.locator(".sidebar-history").getByText(/5,552k tonnes\/year/),
  ).toBeVisible();

  // Moving it to the first year shows that year's rate and tonnage.
  await slider.fill("0");
  await expect(panel.getByText(/1995\s*·\s*9\.7%/)).toBeVisible();
  await expect(
    panel.locator(".sidebar-history").getByText(/3,529k tonnes\/year/),
  ).toBeVisible();
});

test("municipal history shows Eurostat breaks and flags", async ({ page }) => {
  await page.goto("./");
  const select = page.getByLabel("Country and municipal rate");
  const poland = countryByCode("PL")!;
  const history = poland.municipalHistory!;
  const breaks = breakYears(history);
  expect(breaks.length).toBeGreaterThan(0);

  await select.selectOption("PL");
  const section = page.getByRole("dialog").locator(".sidebar-history");
  // The breaks are listed before the slider moves.
  await expect(section).toContainText(`Breaks in series: ${breaks.join(", ")}.`);

  const at = history.findIndex((h) => h.year === breaks[0]);
  await section.getByRole("slider").fill(String(at));
  await expect(section).toContainText(
    `Eurostat flag for ${breaks[0]}: ${flagText(history[at].flags)}.`,
  );
});
