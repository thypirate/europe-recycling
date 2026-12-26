import { test, expect } from "@playwright/test";
import {
  breakYears,
  countryByCode,
  flagText,
  formatRate,
} from "../src/data/recycling";

test("municipal history slider shows older rates", async ({ page }) => {
  await page.goto("./");

  const select = page.getByLabel("Country and municipal rate");
  await select.selectOption("PT");

  const panel = page.getByRole("dialog", { name: "Country details: Portugal" });
  await expect(panel).toBeVisible();

  const slider = panel.getByRole("slider", { name: "Municipal history year" });
  await expect(slider).toBeVisible();

  const history = countryByCode("PT")!.municipalHistory!;
  const section = panel.locator(".sidebar-history");
  const expectYear = async (h: (typeof history)[number]) => {
    const rate = formatRate(h.recyclingRate);
    await expect(section).toContainText(`${h.year} · ${rate}`);
    await expect(section).toContainText(
      `${h.totalTonnes.toLocaleString("en-US")}k tonnes/year`,
    );
    // Screen readers hear the year and rate, not the slider position.
    await expect(slider).toHaveAttribute("aria-valuetext", `${h.year}, ${rate}`);
  };

  // The slider starts on the latest year. Moving it shows the first year.
  await expectYear(history.at(-1)!);
  await slider.fill("0");
  await expectYear(history[0]);

  // Pointing at the right end of the chart goes back to the latest year.
  const chart = section.locator(".history-chart");
  const box = (await chart.boundingBox())!;
  await chart.click({ position: { x: box.width - 4, y: box.height / 2 } });
  await expectYear(history.at(-1)!);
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
