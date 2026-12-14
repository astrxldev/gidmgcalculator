import { expect, test } from "@playwright/test";
import selectCharacter from "./utils/select-character";

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Select a character" })).toBeEnabled({
    timeout: 30000,
  });
});

test("manual calculators share one sheet and retain separate builds", async ({ page }) => {
  test.setTimeout(90000);
  await selectCharacter(page, "Albedo");
  const add = page.getByRole("button", { name: "+ Add Calculator", exact: true });
  await add.scrollIntoViewIfNeeded();
  const rows = page.locator("section[id^=calculator-]");
  await expect(rows).toHaveCount(1);
  await add.click();
  await selectCharacter(page, "Amber");
  await expect(rows).toHaveCount(2);
  const number = rows.nth(1).getByTitle("Link to selected spreadsheet cell").first();
  await expect(page.locator('canvas[id^="univer-sheet-main"]')).toHaveCount(1);
  await number.click();
  const value = Number(await number.textContent());
  const cell = () =>
    page.evaluate(() => {
      window.dispatchEvent(new Event("pagehide"));
      const book = JSON.parse(localStorage.getItem("calculator-spreadsheet")!);
      return book.sheets[book.sheetOrder[0]].cellData[0][0];
    });
  await expect.poll(cell).toMatchObject({ v: value, f: expect.stringMatching(/,2\)$/) });
  await expect(page.getByTestId("spreadsheet-save-status")).toHaveClass(/sr-only/);
  await rows.first().scrollIntoViewIfNeeded();
  const first = rows.first().getByTitle("Link to selected spreadsheet cell").first();
  await expect(first).toBeVisible();
  const firstValue = Number(await first.textContent());
  await page.locator('canvas[id^="univer-sheet-main"]').click({ position: { x: 170, y: 35 } });
  await page.keyboard.press("=");
  await first.click();
  await page.keyboard.type("+A1");
  await page.keyboard.press("Enter");
  await expect
    .poll(() =>
      page.evaluate(() => {
        window.dispatchEvent(new Event("pagehide"));
        const book = JSON.parse(localStorage.getItem("calculator-spreadsheet")!);
        return book.sheets[book.sheetOrder[0]].cellData[0][1]?.v;
      }),
    )
    .toBe(firstValue + value);
  await page.reload();
  await expect(rows).toHaveCount(2, { timeout: 20000 });
  await expect(rows.first().getByRole("heading", { name: "Albedo", exact: true })).toBeVisible();
  await rows.nth(1).scrollIntoViewIfNeeded();
  await expect(rows.nth(1).getByRole("heading", { name: "Amber", exact: true })).toBeVisible();
  await expect.poll(cell).toMatchObject({ v: value });
});

test("setup menu opens dialogs and manages comparison", async ({ page }) => {
  test.setTimeout(60000);
  page.setDefaultTimeout(9000);
  await selectCharacter(page, "Albedo");
  const menu = page.getByRole("combobox").filter({ hasText: "Setup 1" });
  for (const title of ["Share setup", "Save setup"]) {
    await menu.click();
    await page.getByTitle(title, { exact: true }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
  await menu.click();
  await page.getByTitle("Duplicate setup").click();
  await page.getByRole("navigation", { name: "Calculators" }).getByRole("button").first().click();
  await menu.click();
  await expect(page.getByTitle("Compare setup")).toHaveCount(2);
  await page.getByTitle("Compare setup").first().click();
  await page.getByTitle("Compare setup").last().click();
  await page.getByTitle("Set comparison baseline").last().click();
  await expect(page.getByTitle("Set comparison baseline").last()).toHaveAttribute(
    "data-variant",
    "secondary",
  );
  await page.getByTitle("Delete setup").last().click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Confirm" }).click();
  await expect(
    page.getByRole("navigation", { name: "Calculators" }).getByRole("button"),
  ).toHaveCount(2);
});
