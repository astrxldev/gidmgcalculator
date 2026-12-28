import { expect, test } from "@playwright/test";
import openCalculator from "./utils/go-to-page-and-skip-intro";
import selectCharacter from "./utils/select-character";

test("custom buffs use line tabs and custom numeric controls", async ({ page }) => {
  await openCalculator(page);
  await selectCharacter(page, "Amber");
  await expect(page.getByRole("tab", { name: "Buffs", exact: true })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await page.getByTitle("Custom buffs").click();
  await page.getByRole("button", { name: "Add", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Add custom buffs" });
  await expect(dialog.getByRole("tablist")).toHaveAttribute("data-variant", "line");
  await dialog.getByRole("tab", { name: "Attributes" }).click();
  await dialog.getByRole("combobox").click();
  await page.getByRole("option", { name: "DEF%", exact: true }).click();
  const value = dialog.getByRole("spinbutton", { name: "Buff value" });
  await value.fill("50");
  await dialog.getByRole("button", { name: "Increase value" }).click();
  await expect(value).toHaveValue("50.1");
  await value.press("ArrowDown");
  await expect(value).toHaveValue("50");
  await dialog.getByRole("button", { name: "Confirm" }).click();
  const saved = page.getByRole("spinbutton", { name: "DEF%", exact: true });
  await expect(saved).toHaveValue("50");
  await saved.press("Shift+ArrowUp");
  await expect(saved).toHaveValue("51");
});

test("result actions support keyboard navigation and an accessible expanded dialog", async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openCalculator(page);
  await selectCharacter(page, "Amber");
  const trigger = page.getByRole("button", { name: "Result actions" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menuitem", { name: "Tracker" })).toBeVisible();
  await page.getByRole("menuitem", { name: "Expand" }).press("Enter");
  const results = page.getByRole("dialog", { name: "Calculation results" });
  await expect(results).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(results).toHaveCount(0);
});

test("the weapon picker loads original catalog artwork", async ({ page }) => {
  await openCalculator(page);
  await selectCharacter(page, "Amber");
  await page.getByRole("button", { name: /^Configure weapon:/ }).click();
  const portrait = page.getByTitle("Silverdawn", { exact: true }).locator("img").first();
  await portrait.scrollIntoViewIfNeeded();
  await expect(portrait).toHaveAttribute("src", /\/assets\/weaponicon\/UI_EquipIcon_Bow_Ullr\.webp$/);
  await expect.poll(() => portrait.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThanOrEqual(256);
});

test("weapon and artifact controls open the right editor from the keyboard", async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openCalculator(page);
  await selectCharacter(page, "Amber");
  const loadouts = page.getByRole("button", { name: "Open artifact loadouts" });
  await loadouts.hover();
  await expect(page.getByRole("tooltip", { name: "Open artifact loadouts" })).toBeVisible();
  await loadouts.press("Tab");
  await expect(page.getByRole("tooltip", { name: "Open artifact inventory" })).toBeVisible();
  await page.keyboard.press("Escape");
  for (const [trigger, title] of [
    [/^Configure weapon:/, "Configure weapon"],
    [/^Add flower$/, "Configure artifact"],
  ] as const) {
    await page.getByRole("button", { name: trigger }).press("Enter");
    const dialog = page.getByRole("dialog", { name: title });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  }
});
