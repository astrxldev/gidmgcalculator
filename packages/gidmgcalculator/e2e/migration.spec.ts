import { expect, test } from "@playwright/test";
import openCalculator from "./utils/go-to-page-and-skip-intro";
import selectCharacter from "./utils/select-character";

test("desktop displays five panels and keeps the session across routes", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error" && /cannot (contain|be a child)|hydration|Encountered a script/.test(message.text())) errors.push(message.text());
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openCalculator(page);
  const navigation = page.getByRole("navigation", { name: "Main navigation" });
  const activeBackground = await navigation.getByRole("link", { name: "Calculator", exact: true }).evaluate(element => getComputedStyle(element).backgroundColor);
  const inactiveBackground = await navigation.getByRole("link", { name: "My Weapons" }).evaluate(element => getComputedStyle(element).backgroundColor);
  expect(activeBackground).not.toBe(inactiveBackground);
  const panels = page.getByTestId("calculator-panels");
  const cards = panels.locator('[data-slot="calculator-card"]');
  await expect(cards).toHaveCount(5);
  const results = await cards.nth(3).boundingBox();
  const sheet = await cards.nth(4).boundingBox();
  expect(sheet!.y).toBeLessThan(results!.y);
  expect(sheet!.x).toBeGreaterThan(results!.x);
  await selectCharacter(page, "Albedo");
  await expect(page.getByRole("heading", { name: "Albedo", exact: true })).toBeVisible();
  const image = page.locator('img[src*="api.lunaris.moe"][src*="Albedo"]').first();
  await expect(image).toBeVisible();
  await expect(page.locator('[data-slot="avatar"]').first()).toBeVisible();
  await expect(page.getByLabel("calculator_character-level").getByRole("button")).toHaveAttribute("data-variant", "outline");
  await page.getByRole("button", { name: "Open actions" }).click();
  await expect(page.getByRole("menu")).toBeVisible();
  await page.keyboard.press("Escape");
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "My Weapons" })
    .click();
  await expect(page).toHaveURL(/\/weapons$/, {timeout:20000});
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Calculator", exact: true })
    .click();
  await expect(page.getByRole("heading", { name: "Albedo", exact: true })).toBeVisible();
  expect(errors).toEqual([]);
  await page.screenshot({ path: "test-results/calculator-desktop.png", fullPage: true });
});

test("reload keeps the theme and settings without a leave warning", async ({ page }) => {
  await openCalculator(page);
  const prompts: string[] = [];
  page.on("dialog", async (dialog) => {
    prompts.push(dialog.type());
    await dialog.accept();
  });
  await page.getByRole("button", { name: "Switch to light mode" }).click();
  const settings = page.getByRole("button", { name: "Settings", exact: true });
  await settings.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("Confirm before leaving the site")).toHaveCount(0);
  const keepStats = dialog.getByRole("checkbox", { name: "Keep artifact stats when switching to a new set" });
  await keepStats.check();
  await dialog.getByRole("button", { name: "Confirm", exact: true }).click();
  await page.reload();
  expect(prompts).toEqual([]);
  await expect(page.locator("html")).toHaveClass(/light/);
  await settings.click();
  await expect(keepStats).toBeChecked();
});

test("mobile navigation and calculator tabs work", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openCalculator(page);
  await selectCharacter(page, "Albedo");
  await page.getByRole("tab", { name: "Results", exact: true }).click();
  await expect(page.getByRole("tab", { name: "Results", exact: true })).toHaveAttribute(
    "data-state",
    "active",
  );
  // The Next.js dev badge can cover the last tab at mobile widths.
  await page.getByRole("tab", { name: "Sheet", exact: true }).press("Enter");
  await expect(page.getByText("Spreadsheet", { exact: true })).toBeInViewport();
  await expect(page.getByRole("button", { name: "Import all to new sheet" })).toBeInViewport({ timeout: 30000 });
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "My Characters" }).click();
  await expect(page).toHaveURL(/\/characters$/, {timeout:20000});
});

test("local data API and input validation work without old backend services", async ({
  request,
}) => {
  const metadata = await request.get("/api/app-data");
  expect(metadata.status()).toBe(200);
  const payload = await metadata.json();
  expect(payload.data.characters.length).toBeGreaterThan(100);
  expect((await request.get("/api/enka/uid/invalid")).status()).toBe(400);
  expect((await request.get("/api/enka/profile/invalid%20name")).status()).toBe(400);
  expect((await request.get("/api/characters/999999/descriptions")).status()).toBe(404);
  expect(
    (await request.get(`/api/characters/${payload.data.characters[0].code}/descriptions`)).status(),
  ).toBe(200);
});
