import { test, expect } from "@playwright/test";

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