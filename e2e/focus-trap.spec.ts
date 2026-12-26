import { test, expect } from "@playwright/test";

// The details panel must keep keyboard focus inside while it is open: Tab and
// Shift+Tab wrap at the ends, and Escape still closes the panel and returns
// focus to the control that opened it.
test("country details panel traps Tab and Shift+Tab", async ({ page }) => {
  await page.goto("./");

  const select = page.getByLabel("Country and municipal rate");
  await select.focus();
  await select.selectOption("PT");

  const panel = page.getByRole("dialog", { name: "Country details: Portugal" });
  await expect(panel).toBeVisible();
  await expect(panel).toBeFocused();

  const close = panel.getByRole("button", { name: "Close country details" });
  const pin = panel.getByRole("button", { name: "Pin for comparison" });
  const history = panel.getByRole("slider", { name: "Municipal history year" });
  const municipal = panel.getByRole("link", { name: /Municipal dataset/ });
  const packaging = panel.getByRole("link", { name: /Packaging dataset/ });

  // Tab moves through the controls inside the panel in order.
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(pin).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(municipal).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(history).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(packaging).toBeFocused();

  // Tab on the last control wraps to the first.
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();

  // Shift+Tab on the first control wraps to the last.
  await page.keyboard.press("Shift+Tab");
  await expect(packaging).toBeFocused();

  // Shift+Tab moves back through the panel in reverse order.
  await page.keyboard.press("Shift+Tab");
  await expect(history).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(municipal).toBeFocused();

  // A control inside the panel still holds focus.
  await expect(panel.locator(":focus")).toHaveCount(1);

  // Escape closes the panel and returns focus to the country list.
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(select).toBeFocused();
});
