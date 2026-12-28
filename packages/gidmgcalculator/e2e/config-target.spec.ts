import { expect, test } from "@playwright/test";
import openCalculator from "./utils/go-to-page-and-skip-intro";
import selectCharacter from "./utils/select-character";

test("changing the target level and checking a preset preserve custom resistances", async ({ page }) => {
  await openCalculator(page);
  await selectCharacter(page, "Albedo");
  await page.getByRole("button", { name: "Edit target" }).click();

  const dialog = page.getByRole("dialog", { name: /Target configuration/ });
  const level = dialog.getByRole("textbox", { name: "Level", exact: true });
  const pyro = dialog.getByRole("textbox", { name: "Pyro RES" });
  const enemy = dialog.getByRole("button", { name: /^Enemy:/ });
  await pyro.fill("-25");
  await level.fill("110");
  await expect(pyro).toHaveValue("-25");

  await enemy.click();
  await page.getByPlaceholder("Search enemies").fill("THUNDER MANIFESTATION");
  await page.getByRole("option", { name: /Thunder Manifestation/ }).click();
  await expect(level).toHaveValue("110");
  await expect(pyro).toHaveCount(0);

  await enemy.click();
  await page.getByRole("option", { name: "Custom Target" }).click();
  await expect(pyro).toHaveValue("-25");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);

  await page.reload();
  await page.getByRole("button", { name: "Edit target" }).click();
  await expect(level).toHaveValue("110");
  await expect(pyro).toHaveValue("-25");
});
