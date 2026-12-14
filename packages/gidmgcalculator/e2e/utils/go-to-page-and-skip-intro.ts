import { expect, Page } from "@playwright/test";

export default async function gotoPageAndSkipIntro(page: Page) {
  // await page.setViewportSize({
  //   width: 1536,
  //   height: 703,
  // });

  await page.goto("/");

  await expect(page.getByRole("button", { name: "Select a character", exact: true })).toBeEnabled({ timeout: 20000 });
  await expect(page.getByRole("dialog")).toHaveCount(0);
}
