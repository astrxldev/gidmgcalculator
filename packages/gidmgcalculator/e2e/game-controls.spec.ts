import { expect, test } from "@playwright/test";
import openCalculator from "./utils/go-to-page-and-skip-intro";
import selectCharacter from "./utils/select-character";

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

test("local game artwork is optimized by Next.js", async ({ request }) => {
  const response = await request.get("/_next/image", {
    params: { url: "/game/weapons/255.png", w: 96, q: 75 },
    headers: { Accept: "image/webp" },
  });
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/webp");
});

test("weapon and artifact controls open the right editor from the keyboard", async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openCalculator(page);
  await selectCharacter(page, "Amber");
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
