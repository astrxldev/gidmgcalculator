import { expect, Page } from "@playwright/test";

export default async function gotoPageAndSkipIntro(page: Page) {
  // await page.setViewportSize({
  //   width: 1536,
  //   height: 703,
  // });

  await page.goto("/");

  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Close", exact: true })
    .first()
    .click();
  await expect(page.getByRole("button", { name: "Select a character", exact: true })).toBeEnabled();
}
