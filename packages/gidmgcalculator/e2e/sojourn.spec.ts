import { expect, test } from "@playwright/test";
import openCalculator from "./utils/go-to-page-and-skip-intro";
import selectCharacter from "./utils/select-character";

test("mobile teammate Artifact Forge offers Empyrean Sojourn and enables its team buff", async ({ page }) => {
  test.setTimeout(90000);
  page.setDefaultTimeout(10000);
  await page.setViewportSize({ width: 390, height: 844 });
  await openCalculator(page);
  await selectCharacter(page, "Xiao");
  await page.getByRole("tab", { name: "Setup", exact: true }).click();
  await page.getByRole("button", { name: "Add character", exact: true }).first().click();
  await page.getByTitle("Amber", { exact: true }).first().click();
  await page.getByRole("button", { name: "artifact", exact: true }).click();
  const forge = page.getByRole("dialog").filter({ hasText: "Artifact Forge" });
  await expect(forge.getByTitle("Scarlet Proof", { exact: true })).toHaveCount(0);
  await forge.getByTitle("Empyrean Sojourn", { exact: true }).click();
  await page.getByRole("tab", { name: "Modifiers", exact: true }).click();
  await page.getByTitle("Team Bonus", { exact: true }).click();
  await page.getByRole("checkbox", { name: "7.4 Beta rules" }).check();
  await page.getByRole("checkbox", { name: /Xiao.*Quest complete/ }).check();
  await page.getByTitle("Artifacts buffs", { exact: true }).click();
  const buff = page.getByRole("checkbox", { name: "Empyrean Sojourn 4pc" });
  await buff.check();
  await expect(buff).toBeChecked();
});
