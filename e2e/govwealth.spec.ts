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
