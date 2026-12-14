import { expect, test } from "@playwright/test";
import gotoPageAndSkipIntro from "./utils/go-to-page-and-skip-intro";
import selectCharacter from "./utils/select-character";

test("Team Bonus grows when enabling beta controls in a short window", async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 540 });
  await gotoPageAndSkipIntro(page);
  await selectCharacter(page, "Hu Tao");
  const trigger = page.getByTitle("Team Bonus", { exact: true });
  await trigger.click();
  const content = page.locator('[data-slot="accordion-item"]')
    .filter({ has: trigger })
    .locator('[data-slot="accordion-content"]');
  await content.evaluate(async (node) => {
    await Promise.all(node.getAnimations().map((animation) => animation.finished));
  });
  await page.getByRole("checkbox", { name: "7.4 Beta rules" }).click();
  const quest = page.getByRole("checkbox", { name: /Hu Tao.*Quest complete/ });
  await expect(quest).toBeVisible();
  await expect(content.getByText(/While the Paramita Papilio applied/)).toBeVisible();
  await expect.poll(() => content.evaluate((node) => node.scrollHeight - node.clientHeight))
    .toBeLessThanOrEqual(1);
  await quest.click();
  await expect(quest).toBeChecked();
  const last = page.getByTitle("Custom buffs", { exact: true });
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport();
});
