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

test("government wealth: switch between countries and compare them", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
  page.on("pageerror", (e) => problems.push(e.message));
  await page.goto("/#gov-wealth");
  const p = page.locator("#panel-gov-wealth");
  const country = p.getByLabel("Country");
  const reading = p.getByTestId("reading");
  await country.selectOption({ label: "New Zealand" });
  await expect(reading).toContainText("30 June 2025");
  await p.getByLabel("Measure").selectOption({ label: "NZ$ billion" });
  await expect(reading).toContainText("NZ$470b");

  // The year, money and party colours carry over.
  await p.getByRole("slider", { name: "Year" }).fill("11");
  await expect(reading).toContainText("30 June 2020");
  await p.getByRole("checkbox", { name: "Colour background by party in office" }).check();
  await country.selectOption({ label: "United Kingdom" });
  await expect(reading).toContainText("31 December 2020");
  await expect(p.getByLabel("Measure")).toHaveValue("money");
  await expect(reading).toContainText("In office: Conservative");
  await p.getByRole("checkbox", { name: "Adjust for inflation" }).check();
  await expect(p.getByText(/£ billion in 2024 prices/).first()).toBeVisible();
  await p.getByRole("checkbox", { name: "Adjust for inflation" }).uncheck();
  await country.selectOption({ label: "Australia" });
  await expect(p.getByRole("heading", { level: 1 })).toHaveText("What all Australian governments own and owe");
  await expect(reading).toContainText("Minerals");

  const shoot = async (name: string) => {
    for (const width of [1280, 375]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.waitForTimeout(150);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${name} at ${width}`).toBeLessThanOrEqual(width);
      if (shots) await page.screenshot({ path: `${shots}/world-${name}-${width}.png`, fullPage: true });
    }
  };
  await p.getByLabel("Measure").selectOption("gdp");
  await p.getByRole("slider", { name: "Year" }).fill("35");
  for (const code of ["AUS", "NZL", "GBR", "USA", "CAN", "NOR", "JPN"]) {
    await country.selectOption(code);
    await shoot(code);
  }

  await country.selectOption({ label: "All seven together" });
  await expect(p.getByRole("checkbox", { name: "Colour background by party in office" })).toHaveCount(0);
  const lines = p.locator("svg[role=img] circle");
  await expect(lines).toHaveCount(7);
  await shoot("alike");
  await reading.getByRole("checkbox", { name: /Norway/ }).uncheck();
  await expect(lines).toHaveCount(6);
  await shoot("alike-six");
  await p.getByLabel("View").selectOption("published");
  await expect(lines).toHaveCount(5);
  await shoot("published");
  expect(problems).toEqual([]);
});
