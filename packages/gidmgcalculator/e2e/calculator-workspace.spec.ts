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
  await expect(page.locator('canvas[id^="univer-sheet-main"]')).toHaveCount(1, { timeout: 30000 });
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
  await expect(page.getByTitle("Setup Manager")).toHaveCount(0);
  await menu.click();
  await page.getByRole("button", { name: "Rename setup" }).hover();
  await expect(page.getByRole("tooltip")).toHaveText("Rename setup");
  await page.getByRole("button", { name: "Compare setup" }).locator("..").hover();
  await expect(
    page.getByRole("tooltip", { name: "Add another setup to compare damage" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Import setup", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  for (const title of ["Share setup", "Save setup"]) {
    await menu.click();
    await page.getByRole("button", { name: title, exact: true }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
  await menu.click();
  await page.getByRole("button", { name: "Duplicate setup", exact: true }).click();
  await page.getByRole("combobox").filter({ hasText: /Setup/ }).click();
  await page.getByRole("option", { name: "Setup 1", exact: true }).click();
  await menu.click();
  await expect(page.getByRole("button", { name: "Compare setup", exact: true })).toHaveCount(2);
  await page.getByRole("button", { name: "Compare setup", exact: true }).first().click();
  await page.getByRole("button", { name: "Compare setup", exact: true }).last().click();
  await page.getByRole("button", { name: "Set comparison baseline", exact: true }).last().click();
  await expect(
    page.getByRole("button", { name: "Set comparison baseline", exact: true }).last(),
  ).toHaveAttribute("data-variant", "secondary");
  await page.getByRole("button", { name: "Delete setup", exact: true }).last().click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Confirm" }).click();
  await menu.click();
  await expect(page.getByRole("button", { name: "Compare setup", exact: true })).toHaveCount(1);
});

test("switching characters preserves the selected setup and its siblings", async ({ page }) => {
  await selectCharacter(page, "Albedo");
  const picker = page.getByRole("dialog", { name: "Select a character" });
  await page.getByRole("button", { name: "Change character from Albedo" }).click();
  await expect(picker).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(picker).toHaveCount(0);
  await page.getByTitle("Add setup").click();
  await page.getByLabel("Setup name").fill("Setup 2");
  await page.getByRole("dialog").getByRole("button", { name: "Add", exact: true }).click();
  const chooser = page.getByRole("combobox").filter({ hasText: /Setup/ });
  const copy = await chooser.innerText();
  await page.getByRole("button", { name: "Switch character", exact: true }).click();
  await expect(picker).toBeVisible();
  await page.getByTitle("Amber", { exact: true }).click();
  await expect(page.getByRole("heading", { name: "Amber", exact: true })).toBeVisible();
  await expect(chooser).toHaveText(copy);
  await chooser.click();
  await page.getByRole("option", { name: "Setup 1", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Albedo", exact: true })).toBeVisible();
});

test("My Setups reopens a named workspace with its active setup", async ({ page }) => {
  test.setTimeout(90000);
  await selectCharacter(page, "Albedo");
  await page.getByTitle("Add setup").click();
  await page.getByLabel("Setup name").fill("Setup 2");
  await page.getByRole("dialog").getByRole("button", { name: "Add", exact: true }).click();
  const chooser = page.getByRole("combobox").filter({ hasText: /Setup/ });
  const copy = await chooser.innerText();
  await page.getByRole("button", { name: "Save all calculator" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Calculator name").fill("My builds");
  await dialog.getByRole("button", { name: "Save", exact: true }).click();
  await chooser.click();
  await page.getByRole("option", { name: "Setup 1", exact: true }).click();
  await page.goto("/setups");
  const saved = page.locator("section").filter({ hasText: "My builds" }).last();
  await expect(saved).toBeVisible({ timeout: 30000 });
  await saved.getByRole("button", { name: "Rename", exact: true }).click();
  await expect(dialog.getByLabel("Calculator name")).toHaveValue("My builds");
  await dialog.getByLabel("Calculator name").fill("Geo builds");
  await dialog.getByRole("button", { name: "Rename", exact: true }).click();
  await expect(page.getByTitle("Geo builds")).toBeVisible();
  await page.reload();
  const renamed = page.locator("section").filter({ hasText: "Geo builds" }).last();
  await expect(renamed).toBeVisible({ timeout: 30000 });
  await expect(page.getByTitle("My builds")).toHaveCount(0);
  await renamed.getByRole("button", { name: "Open", exact: true }).click();
  await dialog.getByRole("button", { name: "Open", exact: true }).click();
  await expect(page).toHaveURL("/");
  await expect(chooser).toHaveText(copy, { timeout: 30000 });
  await expect(page.getByRole("heading", { name: "Albedo", exact: true })).toBeVisible();
});

test("rename a setup from the selector and keep its name after reload", async ({ page }) => {
  test.setTimeout(60000);
  await selectCharacter(page, "Albedo");
  await page.getByRole("combobox").filter({ hasText: "Setup 1" }).click();
  await page.getByRole("button", { name: "Rename setup", exact: true }).click();
  await page.getByRole("textbox", { name: "Setup name" }).fill("  Geo team  ");
  await page.getByRole("button", { name: "Rename", exact: true }).last().click();
  const renamed = page.getByRole("combobox").filter({ hasText: "Geo team" });
  await expect(renamed).toBeVisible();
  await page.reload();
  await expect(renamed).toBeVisible({ timeout: 30000 });
});

test("calculator rename and delete use in-app dialogs", async ({ page }) => {
  const dialog = page.getByRole("dialog");
  await page.getByRole("button", { name: "Rename", exact: true }).click();
  await dialog.getByLabel("Calculator name").fill("Team A");
  await dialog.getByRole("button", { name: "Rename" }).click();
  await expect(page.getByRole("button", { name: "Team A", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Duplicate", exact: true }).click();
  const copy = page.getByRole("region", { name: "Team A copy" });
  await copy.getByRole("button", { name: "Delete" }).click();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(copy).toBeVisible();
  await copy.getByRole("button", { name: "Delete" }).click();
  await dialog.getByRole("button", { name: "Delete" }).click();
  await expect(copy).toHaveCount(0);
});

test("setup and calculator copies preserve HP, ATK and DEF immediately", async ({ page }) => {
  await selectCharacter(page, "Albedo");
  const rows = page.getByRole("region", { name: /^Calculator 1/ });
  const totals = (index: number) =>
    rows
      .nth(index)
      .getByRole("table", { name: "Attribute Table" })
      .locator("tbody tr:nth-child(-n+3) td:last-child p:first-child");
  const inventory = page.getByRole("button", { name: "Open weapon inventory" });
  await inventory.hover();
  await expect(page.getByRole("tooltip", { name: "Open weapon inventory" })).toBeVisible();
  const level = inventory.locator("../..").locator("..").getByText("Level", { exact: true });
  const levelBox = await level.locator("..").boundingBox();
  expect((await inventory.boundingBox())!.y).toBeGreaterThanOrEqual(levelBox!.y + levelBox!.height);
  const original = await totals(0).allTextContents();
  expect(original).toHaveLength(3);
  for (const value of original) expect(Number(value)).toBeGreaterThan(0);
  await page.getByTitle("Add setup").click();
  await page.getByLabel("Setup name").fill("Setup 2");
  await page.getByRole("dialog").getByRole("button", { name: "Add", exact: true }).click();
  await expect(totals(0)).toHaveText(original);
  await page.getByRole("button", { name: "Duplicate", exact: true }).click();
  await expect(totals(1)).toHaveText(original);
});

test("Polestar Field hints at the limit without applying it", async ({ page }) => {
  await selectCharacter(page, "Albedo");
  await page.getByTitle("Elemental Event buffs").click();
  const stacks = page.getByRole("textbox", { name: "Stacks", exact: true });
  await expect(stacks).toHaveValue("");
  await expect(stacks).toHaveAttribute("placeholder", "12");
  await stacks.fill("12");
  await expect(stacks).toHaveValue("12");
  await stacks.fill("13");
  await expect(stacks).toHaveValue("12");
  await stacks.clear();
  await expect(stacks).toHaveValue("");
  await expect(stacks).toHaveAttribute("placeholder", "12");
  await stacks.fill("5");
  await expect(stacks).toHaveValue("5");
});

test("resize, zoom and clear the shared workbook", async ({ page }) => {
  test.setTimeout(120000);
  const disposedCommands: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("CommandService is disposed")) disposedCommands.push(message.text());
  });
  await selectCharacter(page, "Albedo");
  await page.getByTitle("Add setup").click();
  await page.getByLabel("Setup name").fill("Cancelled");
  await page.getByRole("dialog").getByText("Cancel").click();
  await expect(page.getByRole("combobox").filter({ hasText: "Setup 1" })).toBeVisible();
  await page.getByTitle("Add setup").click();
  await page.getByLabel("Setup name").fill("Crystal");
  await page.getByRole("dialog").getByText("Add", { exact: true }).click();
  const divider = page.getByRole("separator", { name: "Resize spreadsheet" });
  const before = (await divider.boundingBox())!;
  await page.mouse.move(before.x + 6, before.y + 30);
  await page.mouse.down();
  await page.mouse.move(before.x - 70, before.y + 30, { steps: 5 });
  await page.mouse.up();
  await expect.poll(async () => (await divider.boundingBox())!.x).toBeLessThan(before.x);
  const zoom = page.getByRole("button", { name: "Zoom in", exact: true });
  await page.getByText("Import all to new sheet").click();
  await zoom.click();
  await expect(zoom).toHaveAttribute("title", "110%");
  const zoomOut = page.getByRole("button", { name: "Zoom out", exact: true });
  await expect(zoomOut.locator("svg.lucide-minus")).toBeVisible();
  await zoomOut.click();
  await expect(zoomOut).toHaveAttribute("title", "100%");
  expect(disposedCommands).toEqual([]);
  const clear = page.getByRole("button", { name: "Clear all sheets", exact: true });
  await clear.click();
  await page.getByRole("dialog").getByText("Cancel").click();
  await clear.click();
  await page.getByRole("dialog").getByRole("button", { name: "Clear all sheets" }).click();
  await expect
    .poll(() =>
      page.evaluate(
        () => JSON.parse(localStorage.getItem("calculator-spreadsheet")!).sheetOrder.length,
      ),
    )
    .toBe(1);
  await page.reload();
  await expect(page.getByRole("combobox").filter({ hasText: "Crystal" })).toBeVisible({
    timeout: 30000,
  });
  await expect.poll(async () => (await divider.boundingBox())!.x).toBeLessThan(before.x);
});
