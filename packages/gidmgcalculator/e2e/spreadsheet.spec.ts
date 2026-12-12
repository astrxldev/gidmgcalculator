import { test, expect } from "@playwright/test";
import openCalculator from "./utils/go-to-page-and-skip-intro";
import selectCharacter from "./utils/select-character";

test("link calculator results in Univer formulas and recalculate when character level changes", async ({
  page,
}) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.setViewportSize({ width: 1440, height: 1100 });
  await openCalculator(page);
  await selectCharacter(page, "Albedo");
  const sheet = page
    .getByTestId("calculator-panels")
    .locator('[data-slot="calculator-card"]')
    .filter({ has: page.getByText("Spreadsheet", { exact: true }) });
  await expect(sheet).toBeInViewport();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(sheet.locator("table")).toHaveCount(0);
  const number = page.getByTitle("Link to selected spreadsheet cell").first();
  await expect(number).toBeVisible({ timeout: 45000 });
  await expect(sheet.locator("canvas").first()).toBeAttached();
  const value = Number(await number.textContent());
  await number.click();
  await expect(sheet.getByRole("status")).toHaveText("Linked result to A1");
  const cells = () =>
    page.evaluate(() => {
      window.dispatchEvent(new Event("pagehide"));
      const book = JSON.parse(sessionStorage.getItem("calculator-spreadsheet")!);
      return book.sheets[book.sheetOrder[0]].cellData[0];
    });

  await expect.poll(async () => (await cells())[0].v).toBe(value);

  // B1 is drawn on the Univer canvas.
  const grid = sheet.locator('canvas[id^="univer-sheet-main"]');
  await grid.click({ position: { x: 170, y: 35 }, force: true });
  await page.keyboard.press("=");
  await number.click();
  await expect(sheet.getByRole("status")).toHaveText("Inserted reference in B1");
  await page.keyboard.type("*2");
  await page.keyboard.press("Enter");
  await expect.poll(async () => (await cells())[1]?.v).toBe(value * 2);
  await page.getByLabel("calculator_character-level").getByRole("button").click();
  await page.getByRole("button", { name: "Level 90", exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(number).not.toHaveText(String(value));
  const updated = Number(await number.textContent());
  await expect.poll(async () => (await cells())[0].v).toBe(updated);
  await expect.poll(async () => (await cells())[1]?.v).toBe(updated * 2);
  await sheet.getByRole("button", { name: "Import all to new sheet" }).click();
  await expect(sheet.getByText(/Imported .* rows into Results 1/)).toBeVisible();

  await expect
    .poll(async () =>
      page.evaluate(() => {
        window.dispatchEvent(new Event("pagehide"));
        const book = JSON.parse(sessionStorage.getItem("calculator-spreadsheet")!);
        return book.sheets[book.sheetOrder[1]]?.cellData[1][3].v;
      }),
    )
    .toBe(updated);
  await page.reload();
  const snapshot = await page.evaluate(() =>
    JSON.parse(sessionStorage.getItem("calculator-spreadsheet")!),
  );
  const [original, imported] = snapshot.sheetOrder;
  expect(snapshot.sheets[original].cellData[0][0].v).toBe(updated);
  expect(snapshot.sheets[imported].cellData[1][3].v).toBe(updated);
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Close", exact: true })
    .first()
    .click();
  await selectCharacter(page, "Albedo");
  await expect(sheet.getByText("Results 1", { exact: true }).first()).toBeVisible();
  await expect.poll(async () => (await cells())[1]?.v).toBe(value * 2);
  expect(errors).toEqual([]);
});
