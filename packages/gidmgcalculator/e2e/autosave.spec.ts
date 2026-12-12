import { expect, test } from "@playwright/test";
import openCalculator from "./utils/go-to-page-and-skip-intro";
import selectCharacter from "./utils/select-character";

test("restores a build and spreadsheet in a new tab", async ({ page, context }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openCalculator(page);
  await selectCharacter(page, "Albedo");
  await page.getByRole("button", { name: "Import all to new sheet" }).click();
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("calculator-spreadsheet")))
    .toContain("Results 1");
  const settings = await page.evaluate(() => localStorage.getItem("storage:settings"));
  expect(JSON.parse(settings!).state.persistUserData).toBe(true);
  await page.close();

  const reopened = await context.newPage();
  await reopened.setViewportSize({ width: 1440, height: 1000 });
  await reopened.goto("/");

  await expect(reopened.getByRole("heading", { name: "Albedo", exact: true })).toBeVisible();
  await reopened.getByRole("button", { name: "Import all to new sheet" }).click();
  await expect(reopened.getByText(/Imported .* rows into Results 2/)).toBeVisible();
});

test("batches the workbook and workspace after 10 idle seconds", async ({ page }) => {
  test.setTimeout(90000);
  const uploads: { at: number; data: { workspace: string; spreadsheet: string } }[] = [];
  await page.route("**/api/save", (route) => {
    if (route.request().method() === "PUT") {
      uploads.push({ at: Date.now(), data: route.request().postDataJSON().data });
      return route.fulfill({ json: { revision: uploads.length } });
    }
    return route.fulfill({
      json: { id: "idle-test", name: "Test", revision: uploads.length, data: uploads.at(-1)?.data },
    });
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openCalculator(page);
  await selectCharacter(page, "Albedo");
  const button = page.getByRole("button", { name: "Import all to new sheet" });
  await button.click();
  await button.click();
  await expect
    .poll(() =>
      page.evaluate(() => localStorage.getItem("account:idle-test:calculator-spreadsheet")),
    )
    .toContain("Results 2");
  const start = uploads.length;
  await page.waitForTimeout(5000);
  await page.mouse.move(12, 40);
  const moved = Date.now();
  await expect.poll(() => uploads.length, { timeout: 15000 }).toBe(start + 1);
  expect(uploads[start].at - moved).toBeGreaterThanOrEqual(9800);
  expect(uploads[start].data.spreadsheet).toContain("Results 2");
  expect(uploads[start].data.workspace).toBeTruthy();
  await expect(page.getByTestId("spreadsheet-save-status")).toHaveText("Cloud saved");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.getByText("Results 2", { exact: true }).first()).toBeVisible();
});
