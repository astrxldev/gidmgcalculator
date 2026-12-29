import type { IWorkbookData } from "@univerjs/presets";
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
  // Keep columns A through E in view during the fixed-coordinate canvas clicks.
  await page.setViewportSize({ width: 1680, height: 1100 });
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
  await expect(sheet.locator("canvas").first()).toBeAttached({ timeout: 30000 });
  const value = Number(await number.textContent());
  await number.click();
  await expect(sheet.getByRole("status")).toHaveText("Linked result to A1");
  const cells = () =>
    page.evaluate(() => {
      window.dispatchEvent(new Event("pagehide"));
      const book = JSON.parse(localStorage.getItem("calculator-spreadsheet")!) as IWorkbookData;
      return book.sheets[book.sheetOrder[0]].cellData![0];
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
  await grid.click({ position: { x: 260, y: 35 }, force: true });
  await sheet
    .locator('canvas[id="univer-doc-main-canvas"]')
    .first()
    .click({ position: { x: 10, y: 12 }, force: true });
  await page.keyboard.type("=");
  await number.click();
  await expect(sheet.getByRole("status")).toHaveText("Inserted reference in C1");
  await page.keyboard.type("*3");
  await page.keyboard.press("Enter");
  await expect.poll(async () => (await cells())[2]?.v).toBe(value * 3);
  await grid.click({ position: { x: 440, y: 35 }, force: true });
  await sheet
    .locator('canvas[id="univer-doc-main-canvas"]')
    .first()
    .click({ position: { x: 10, y: 12 }, force: true });
  await number.click();
  await page.keyboard.type("+1");
  await page.keyboard.press("Enter");
  await expect.poll(async () => (await cells())[4]?.v).toBe(value + 1);
  await page.getByTitle("Add setup").click();
  await page.getByLabel("Setup name").fill("Setup 2");
  await page.getByRole("dialog").getByRole("button", { name: "Add", exact: true }).click();
  await grid.click({ position: { x: 350, y: 35 }, force: true });
  await number.click();
  await expect.poll(async () => (await cells())[3]?.v).toBe(value);
  await page.getByLabel("calculator_character-level").getByRole("button").click();
  await page.getByRole("button", { name: "Level 90", exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(number).not.toHaveText(String(value));
  const updated = Number(await number.textContent());
  await expect.poll(async () => (await cells())[3].v).toBe(updated);
  expect((await cells())[0].v).toBe(value);
  await page.getByRole("combobox").filter({ hasText: /Setup/ }).click();
  await page.getByRole("option", { name: "Setup 1", exact: true }).click();
  await expect(number).toHaveText(String(value));
  await expect.poll(async () => (await cells())[3].v).toBe(updated);
  await expect.poll(async () => (await cells())[1]?.v).toBe(value * 2);
  await sheet.getByRole("button", { name: "Import all to new sheet" }).click();
  await expect(sheet.getByText(/Imported .* rows into Results 1/)).toBeVisible();

  await expect
    .poll(async () =>
      page.evaluate(() => {
        window.dispatchEvent(new Event("pagehide"));
        const book = JSON.parse(localStorage.getItem("calculator-spreadsheet")!) as IWorkbookData;
        return book.sheets[book.sheetOrder[1]]?.cellData![1][3].v;
      }),
    )
    .toBe(value);
  await page.reload();
  const snapshot = await page.evaluate(
    () => JSON.parse(localStorage.getItem("calculator-spreadsheet")!) as IWorkbookData,
  );
  const [original, imported] = snapshot.sheetOrder;
  expect(snapshot.sheets[original].cellData![0][0].v).toBe(value);
  expect(snapshot.sheets[imported].cellData![1][3].v).toBe(value);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(sheet.getByText("Results 1", { exact: true }).first()).toBeVisible({
    timeout: 30000,
  });
  await expect.poll(async () => (await cells())[1]?.v).toBe(value * 2);
  expect(errors).toEqual([]);
});

for (const [character, skill, column, formula] of [
  ["Albedo", "Charged Attack", 4, '=GIRESULT("NAs","Charged Attack","average",1)+2'],
  ["Odette", '"Plume" Move', 0, '=GIRESULT("ES","%22Plume%22 Move","base",1)+2'],
  ["Odette", '"Wing" Move', 0, '=GIRESULT("ES","%22Wing%22 Move","base",1)+2'],
] as const) {
  test(`narrow formula bar keeps typing after linking ${character} ${skill}`, async ({ page }) => {
    test.setTimeout(60000);
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.setViewportSize({ width: 2180, height: 1000 });
    await openCalculator(page);
    await selectCharacter(page, character);
    const grid = page.locator('canvas[id^="univer-sheet-main"]');
    const bar = page.locator('canvas[id="univer-doc-main-canvas"]').first();
    const result = page
      .getByRole("row", { name: skill, exact: true })
      .first()
      .getByTitle("Link to selected spreadsheet cell")
      .nth(column);
    await expect(bar).toBeVisible({ timeout: 30000 });
    await expect(result).toBeVisible();
    const damage = Number(await result.textContent());
    await grid.click({ position: { x: 170, y: 83 } });
    await page.keyboard.press("=");
    await bar.click({ position: { x: 30, y: 12 } });
    await result.click();
    await expect(page.getByText("Inserted reference in B3", { exact: true }).first()).toBeVisible();
    await page.keyboard.type("+2", { delay: 100 });
    await page.keyboard.press("Enter");
    await expect
      .poll(() =>
        page.evaluate(() => {
          const book = JSON.parse(
            localStorage.getItem("calculator-spreadsheet") ?? "null",
          ) as IWorkbookData | null;
          return book?.sheets[book.sheetOrder[0]].cellData![2]?.[1];
        }),
      )
      .toMatchObject({ f: formula, v: damage + 2 });
    expect(errors).toEqual([]);
  });
}
