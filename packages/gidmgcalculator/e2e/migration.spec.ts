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
  await expect(panels.locator(':scope > [data-slot="calculator-card"]')).toHaveCount(5);
  expect(
    await panels.evaluate(
      (element) => getComputedStyle(element).gridTemplateColumns.split(" ").length,
    ),
  ).toBe(3);
  const cards = panels.locator(':scope > [data-slot="calculator-card"]');
  const results = await cards.nth(3).boundingBox();
  const sheet = await cards.nth(4).boundingBox();
  expect(sheet!.y).toBe(results!.y);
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
  await expect(page).toHaveURL(/\/weapons$/);
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Calculator", exact: true })
    .click();
  await expect(page.getByRole("heading", { name: "Albedo", exact: true })).toBeVisible();
  expect(errors).toEqual([]);
  await page.screenshot({ path: "test-results/calculator-desktop.png", fullPage: true });
});

test("theme and settings survive a reload", async ({ page }) => {
  await openCalculator(page);
  await page.getByRole("button", { name: "Switch to light mode" }).click();
  await expect(page.locator("html")).toHaveClass(/light/);
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  const dialog = page.getByRole("dialog");
  const beforeUnload = dialog.getByRole("checkbox", { name: "Confirm before leaving the site" });
  await beforeUnload.uncheck();
  await dialog.getByRole("button", { name: "Confirm", exact: true }).click();
  await page.reload();
  await page.getByRole("dialog").getByRole("button", { name: "Close", exact: true }).click();
  await expect(page.locator("html")).toHaveClass(/light/);
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await expect(
    page.getByRole("dialog").getByRole("checkbox", { name: "Confirm before leaving the site" }),
  ).not.toBeChecked();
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
  await page.getByRole("tab", { name: "Sheet", exact: true }).click();
  await expect(page.getByText("Spreadsheet", { exact: true })).toBeInViewport();
  await expect(page.getByRole("button", { name: "Import all to new sheet" })).toBeInViewport({ timeout: 30000 });
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "My Characters" }).click();
  await expect(page).toHaveURL(/\/characters$/);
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
