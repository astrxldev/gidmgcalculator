import { expect, test } from "@playwright/test";
import selectCharacter from "./utils/select-character";

test("mobile results pin one hit and copy the section as spreadsheet columns", async ({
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
  await expect(pinned.getByRole("row", { name: "2-Hit" })).toBeVisible();
  await attacks.getByRole("button", { name: /Copy results/ }).click();
  const values = await attacks
    .getByRole("row", { name: "1-Hit" })
    .getByRole("cell")
    .allTextContents();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toContain(values.join("\t"));
  await pinned.getByRole("button", { name: "Unpin 2-Hit" }).click();
  await expect(pinned).toHaveCount(0);
});
