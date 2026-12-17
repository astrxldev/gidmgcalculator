import { expect, test } from "@playwright/test";
import openCalculator from "./utils/go-to-page-and-skip-intro";
import selectCharacter from "./utils/select-character";
test("merge guest workspace and keep guest independent", async ({ page }) => {
  let signedIn = false,
    revision = 0,
    data: unknown;
  await page.route("**/api/save", (route) => {
    if (!signedIn) return route.fulfill({ json: { accountsEnabled: true } });
    if (route.request().method() === "PUT") {
      const body = route.request().postDataJSON();
      expect(body.revision).toBe(revision);
      data = body.data;
      return route.fulfill({ json: { revision: ++revision } });
    }
    return route.fulfill({ json: { id: "test", name: "Test", revision, data } });
  });
  await openCalculator(page);
  await selectCharacter(page, "Albedo");
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("calculator-workspace-v1")))
    .toBeTruthy();
  await page.getByRole("button", { name: "Add character", exact: true }).first().click();
  await page.getByTitle("Amber", { exact: true }).first().click();
  await page.locator("button img").first().waitFor();
  const overflow = await page.locator("button img").evaluateAll((images) =>
    images.flatMap((img) => {
      const box = img.getBoundingClientRect(),
        control = img.closest("button")!.getBoundingClientRect();
      return box.width > control.width + 1 || box.height > control.height + 1
        ? [img.outerHTML.slice(0, 120)]
        : [];
    }),
  );
  expect(overflow).toEqual([]);
  test.setTimeout(90000);
  signedIn = true;
  await page.reload();
  await expect(page.getByRole("heading", { name: "Albedo", exact: true })).toBeVisible({timeout:20000});
  await page.getByRole("button", { name: /Test/ }).first().click();
  await page.getByRole("button", { name: "Switch to Database" }).click();
  await expect(page.getByRole("button", {name:"Select a character"})).toBeVisible({timeout:20000});
  await page.getByRole("button", { name: /Test/ }).first().click();
  page.on("dialog", (d) => d.accept());
  await Promise.all([
    page.waitForEvent("domcontentloaded"),
    page.getByRole("button", { name: "Merge local save" }).click(),
  ]);

  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("account:test:calculator-workspace-v1")), {timeout:20000})
    .toBeTruthy();
  await expect(page.getByRole("heading", { name: "Albedo", exact: true })).toBeVisible({timeout:20000});
  expect(await page.evaluate(() => localStorage.getItem("calculator-workspace-v1"))).toBeTruthy();
  await page.getByRole("button", { name: /Test/ }).first().click();
  await page.getByRole("button", { name: "Switch to Local" }).click();
  await expect(page.getByText(/^Local saves/)).toBeVisible({timeout:15000});
  await expect(page.getByRole("heading", {name:"Albedo",exact:true})).toBeVisible();
});

for (const mobile of [false, true]) {
  test("account dialog on " + (mobile ? "mobile" : "desktop"), async ({ page }) => {
    await page.setViewportSize(mobile ? { width: 375, height: 720 } : { width: 1440, height: 960 });
    await page.route("**/api/save", (route) => route.fulfill({ json: { accountsEnabled: true } }));
    await page.goto("/");
    const trigger = page.getByRole("button", { name: mobile ? "Account" : /Sign in \/ Register/ });
    await trigger.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toHaveAccessibleName("Sign in");
    await dialog.getByRole("button", { name: "Create account" }).click();
    await expect(dialog.getByLabel("Password")).toHaveAttribute("autocomplete", "new-password");
    await expect(dialog.getByLabel("Email")).toBeVisible();
    expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    if (mobile) {
      await page.getByRole("button", { name: "Open navigation" }).click();
      await page.getByRole("button", { name: /Sign in \/ Register/ }).click();
      await expect(page.getByRole("dialog", { name: "Sign in" })).toBeVisible();
    } else {
      await page.getByRole("button", { name: "Settings", exact: true }).first().click();
      await expect(dialog.getByLabel("Email")).toHaveCount(0);
    }
  });
}

test("sign-in distinguishes disabled accounts from a failed check and recovers", async ({ page }) => {
  let checks = 0;
  await page.route("**/api/save", (route) => {
    checks++;
    if (checks === 1) return route.abort();
    return route.fulfill({ json: { accountsEnabled: checks > 2 } });
  });
  await page.goto("/");
  await page.getByRole("button", { name: /Sign in \/ Register/ }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("reach the sign-in service");
  await dialog.getByText("Check again").click();
  await expect(dialog).toContainText("Cloud sign-in is disabled");
  await dialog.getByText("Check again").click();
  await expect(dialog.getByLabel("Email")).toBeVisible();
});
