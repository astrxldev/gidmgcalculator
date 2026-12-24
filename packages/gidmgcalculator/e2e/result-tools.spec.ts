import { expect, test } from "@playwright/test";
import selectCharacter from "./utils/select-character";

test("mobile results pin multiple hits and copy the section as spreadsheet columns", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto("/");
  await selectCharacter(page, "Albedo");
  await page.getByRole("tab", { name: "Results" }).click();
  const attacks = page.getByRole("table", { name: "Normal Attacks", exact: true });
  const pinned = page.getByRole("table", { name: "Pinned Normal Attacks" });
  await attacks.getByRole("button", { name: "Pin 1-Hit" }).click();
  await expect(pinned.getByRole("row")).toHaveCount(2);
  await attacks.getByRole("button", { name: "Pin 2-Hit" }).click();
  await expect(pinned.getByRole("row")).toHaveCount(3);
  await expect(pinned.getByRole("row", { name: "1-Hit" })).toBeVisible();
  await expect(pinned.getByRole("row", { name: "2-Hit" })).toBeVisible();
  await pinned.getByRole("button", { name: /Copy results/ }).click();
  const values = await attacks
    .getByRole("row", { name: "1-Hit" })
    .getByRole("cell")
    .allTextContents();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toContain(values.join("\t"));
  await pinned.getByRole("button", { name: "Unpin 2-Hit" }).click();
  await expect(pinned.getByRole("row")).toHaveCount(2);
  await expect(pinned.getByRole("row", { name: "1-Hit" })).toBeVisible();
  await attacks.getByRole("button", { name: "Unpin 1-Hit" }).click();
  await expect(pinned).toHaveCount(0);
});

test("pins from separate sections remain linked to the spreadsheet", async ({ page }) => {
  await page.setViewportSize({ width: 1680, height: 1100 });
  await page.goto("/");
  await selectCharacter(page, "Albedo");
  await page.getByRole("button", { name: "Pin 1-Hit", exact: true }).click();
  await page.getByRole("button", { name: "Pin Skill DMG", exact: true }).click();
  const attacks = page.getByRole("table", { name: "Pinned Normal Attacks" });
  const skill = page.getByRole("table", { name: "Pinned Elemental Skill" });
  await expect(attacks).toBeInViewport();
  await expect(skill).toBeInViewport();
  await page.locator('canvas[id^="univer-sheet-main"]').first().waitFor();
  await skill.getByTitle("Link to selected spreadsheet cell").first().click();
  await expect(page.getByRole("status").filter({ hasText: "Linked result to A1" })).toBeAttached();
  await attacks.getByRole("button", { name: "Unpin 1-Hit" }).click();
  await expect(attacks).toHaveCount(0);
  await expect(skill).toBeInViewport();
});
