import { expect, type Page } from "@playwright/test";

export default async function selectCharacter(page: Page, name: string) {
  await page.getByRole("button", { name: "Select a character" }).click();

  await page.getByTitle(name).click();
  await expect(page.getByRole("dialog", { name: "Select a character" })).toHaveCount(0);
  await expect(page.getByRole("dialog", { name: "Enhanceable" })).toHaveCount(0);
}
