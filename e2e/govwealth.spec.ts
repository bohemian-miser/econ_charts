import { expect, test } from "@playwright/test";

const shots = process.env.SHOTS;

test("government wealth: every view, measure, year and table", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
  page.on("pageerror", (e) => problems.push(e.message));
  await page.goto("/#gov-wealth");
  const p = page.locator("#panel-gov-wealth");
  const reading = p.getByTestId("reading");
  await expect(reading).toContainText("30 June 2026");
  await expect(reading).toContainText("−21.8%");
  await p.getByLabel("Measure").selectOption({ label: "$ billion" });
  await expect(reading).toContainText("−$640b");

  // Point at the first column.
  const svg = p.locator("svg[role=img]");
  const box = (await svg.boundingBox())!;
  await page.mouse.move(box.x + 75, box.y + 200);
  await expect(reading).toContainText("30 June 2001");
  await p.getByRole("slider", { name: "Year" }).fill("7");
  await expect(reading).toContainText("30 June 2008");
  await expect(reading).toContainText("$71.2b");
  await p.getByText(/Table of every year/).click();
  await expect(p.getByRole("cell", { name: "−$640b" })).toBeVisible();
  await p.getByText(/Table of every year/).click();

  for (const [id, text] of [
    ["balance", "Net worth"],
    ["levels", "All governments"],
    ["debt", "For the States"],
    ["purpose", "War"],
    ["works", "Snowy Mountains scheme"],
  ]) {
    await p.getByLabel("View").selectOption(id);
    await expect(reading).toContainText(text);
    for (const width of [1280, 375]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.waitForTimeout(150);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${id} at ${width}`).toBeLessThanOrEqual(width);
      if (shots) await page.screenshot({ path: `${shots}/gov-${id}-${width}.png`, fullPage: true });
    }
  }
  expect(problems).toEqual([]);
});

test("government wealth: background by party in office", async ({ page }) => {
  await page.goto("/#gov-wealth");
  const p = page.locator("#panel-gov-wealth");
  const toggle = p.getByRole("checkbox", { name: "Colour background by party in office" });
  const bands = p.getByTestId("office");
  await expect(toggle).not.toBeChecked();
  await expect(bands).toHaveCount(0);
  await toggle.check();
  // Coalition to 2007, Labor to 2013, Coalition to 2022, Labor since.
  await expect(bands).toHaveCount(4);
  await expect(p.getByTestId("office-key")).toContainText("Labor");
  await expect(p.getByTestId("reading")).toContainText("In office federally: Labor");
  await p.getByRole("slider", { name: "Year" }).fill("21");
  await expect(p.getByTestId("reading")).toContainText("In office federally: Coalition, then Labor from 23 May");

  for (const id of ["balance", "levels", "debt", "purpose"]) {
    await p.getByLabel("View").selectOption(id);
    await expect(bands.first()).toBeVisible();
    for (const width of [1280, 375]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.waitForTimeout(150);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${id} at ${width}`).toBeLessThanOrEqual(width);
      if (shots) await page.screenshot({ path: `${shots}/party-${id}-${width}.png`, fullPage: true });
    }
  }

  // Five separate dates have no timeline to shade.
  await p.getByLabel("View").selectOption("works");
  await expect(toggle).toHaveCount(0);
  await expect(bands).toHaveCount(0);
  await p.getByLabel("View").selectOption("debt");
  await expect(toggle).toBeChecked();
  await toggle.uncheck();
  await expect(bands).toHaveCount(0);
});

test("government wealth: adjust for inflation", async ({ page }) => {
  await page.goto("/#gov-wealth");
  const p = page.locator("#panel-gov-wealth");
  const toggle = p.getByRole("checkbox", { name: "Adjust for inflation" });
  const reading = p.getByTestId("reading");
  await expect(toggle).not.toBeChecked();
  // From a share of GDP, ticking it moves to dollars.
  await toggle.check();
  await expect(p.getByLabel("Measure")).toHaveValue("dollars");
  await p.getByRole("slider", { name: "Year" }).fill("7");
  await expect(reading).toContainText("$114b");
  await expect(p.getByText(/Table of every year, \$ billion in June 2026 prices/)).toBeVisible();
  await toggle.uncheck();
  await expect(reading).toContainText("$71.2b");
  await toggle.check();
  await p.getByLabel("Measure").selectOption("gdp");
  await expect(toggle).not.toBeChecked();
  await toggle.check();
  for (const id of ["balance", "levels", "debt", "purpose"]) {
    await p.getByLabel("View").selectOption(id);
    await expect(toggle).toBeChecked();
    for (const width of [1280, 375]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.waitForTimeout(150);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${id} at ${width}`).toBeLessThanOrEqual(width);
      if (shots) await page.screenshot({ path: `${shots}/real-${id}-${width}.png`, fullPage: true });
    }
  }
  await p.getByLabel("View").selectOption("works");
  await expect(toggle).toHaveCount(0);
});
