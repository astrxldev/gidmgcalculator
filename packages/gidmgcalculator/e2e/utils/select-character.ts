import { Page } from "@playwright/test";

export default async function selectCharacter(page: Page, name: string) {
  await page.getByRole("button", { name: "Select a character" }).click();

  await page.getByTitle(name).click();
  const enhancementNotice = page
    .getByRole("dialog")
    .filter({ hasText: "Enhanceable" })
    .getByRole("button", { name: "Cancel", exact: true });
  try {
    await enhancementNotice.waitFor({ state: "visible", timeout: 1500 });
    await enhancementNotice.click();
  } catch (error) {
    if (!(error instanceof Error) || !error.message.includes("Timeout")) throw error;
  }
}
