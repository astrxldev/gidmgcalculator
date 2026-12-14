import { expect, test } from "@playwright/test";
import selectCharacter from "./utils/select-character";

test("comparison focus keeps one damage aspect selected", async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await selectCharacter(page, "Albedo");
  const menu = page.getByRole("combobox").filter({ hasText: "Setup 1" });
  await menu.click();
  await page.getByTitle("Duplicate setup").click();
  await page.getByRole("navigation", { name: "Calculators" }).getByRole("button").first().click();
  await menu.click();
  await page.getByTitle("Compare setup").first().click();
  await page.getByTitle("Compare setup").last().click();
  await page.keyboard.press("Escape");
  const focus = page.getByLabel("Comparison focus");
  await expect(focus.getByText("Average")).toHaveAttribute("data-state", "on");
  for (const label of ["Crit", "Crit", "Non-crit", "Average"]) {
    const option = focus.getByText(label, { exact: true });
    await option.click();
    await expect(option).toHaveAttribute("data-state", "on");
    await expect(focus.locator('[data-state="on"]')).toHaveCount(1);
  }
});
