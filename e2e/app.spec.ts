import { readFileSync } from "node:fs";
import { type Page, expect, test } from "@playwright/test";

const shots = process.env.SHOTS;
const shot = async (page: Page, name: string) => {
  if (shots) await page.screenshot({ path: `${shots}/${name}.png`, fullPage: true });
};

let problems: string[];
test.beforeEach(({ page }) => {
  problems = [];
  page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
  page.on("pageerror", (e) => problems.push(e.message));
  page.on("response", (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
});
test.afterEach(() => expect(problems).toEqual([]));

const panel = (page: Page, id: string) => page.locator(`#panel-${id}`);
const settle = (page: Page) => page.waitForTimeout(500);

/** Click the first ranked row; returns the tooltip. */
async function openRow(page: Page, id: string, fromTop = 42) {
  await panel(page, id).locator("canvas").click({ position: { x: 300, y: fromTop } });
  return panel(page, id).getByTestId("tooltip");
}

test("misery: tooltip, hide, pins, rows, source, playback", async ({ page }) => {
  await page.goto("/");
  const p = panel(page, "misery");
  await settle(page);
  await shot(page, "misery-2000");
  // The long country list must scroll in its own box, not stretch the page.
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThan(1500);

  let tip = await openRow(page, "misery");
  await expect(tip).toContainText("Belarus");
  await expect(tip).toContainText("Unemployment");
  await expect(tip).toContainText("Inflation");
  await expect(tip).not.toContainText(/total/i);
  await expect(tip).toContainText("1 of");
  await tip.getByRole("button", { name: "Hide from chart" }).click();
  await expect(tip).toHaveCount(0);
  await expect(p.getByRole("switch", { name: "Belarus" })).not.toBeChecked();
  await settle(page);
  tip = await openRow(page, "misery");
  await expect(tip).toContainText("2 of");
  await tip.getByRole("button", { name: "Close" }).click();

  await p.getByRole("button", { name: "Show all" }).click();
  await expect(p.getByRole("switch", { name: "Belarus" })).toBeChecked();
  await p.getByLabel("Search countries").fill("venez");
  await p.locator("aside label", { hasText: "Venezuela" }).click();
  await expect(p.getByRole("switch", { name: "Venezuela" })).not.toBeChecked();
  await p.getByLabel("Search countries").fill("");

  await p.getByRole("slider", { name: "Year" }).fill("2015");
  await expect(p.getByText(/N\/A in 2015/)).toContainText(/countr/);
  await settle(page);
  await shot(page, "misery-2015-no-venezuela");

  await p.getByLabel("Compare 1").selectOption({ label: "Japan" });
  await p.getByLabel("Compare 2").selectOption({ label: "Japan" });
  await expect(p.getByLabel("Compare 1")).toHaveValue("USA");
  await p.getByLabel("Show", { exact: true }).selectOption("30");
  await settle(page);
  await shot(page, "misery-top30-usa-japan");
  await p.getByLabel("Show", { exact: true }).selectOption("15");

  await p.getByLabel("Source").selectOption({ label: "World Bank" });
  await expect(p.getByTestId("sources")).toContainText("SL.UEM.TOTL.ZS");
  await expect(p.getByTestId("sources")).toContainText("No data for 2026");
  await p.getByRole("slider", { name: "Year" }).fill("2026");
  await expect(p.getByRole("slider", { name: "Year" })).toHaveValue("2025");
  await p.getByLabel("Source").selectOption({ label: "IMF" });
  await expect(p.getByTestId("sources")).toContainText("PCPIPCH");
  await p.getByRole("slider", { name: "Year" }).fill("2026");
  await settle(page);
  await shot(page, "misery-2026");

  await p.getByRole("button", { name: "Reset" }).click();
  await expect(p.getByRole("slider", { name: "Year" })).toHaveValue("2000");
  await p.getByLabel("Speed").selectOption("6");
  await p.getByRole("button", { name: "Play" }).click();
  await page.waitForTimeout(1000);
  await shot(page, "misery-playing");
  await p.getByRole("button", { name: "Pause" }).click();
  const paused = Number(await p.getByRole("slider", { name: "Year" }).inputValue());
  expect(paused).toBeGreaterThan(2001);
  await p.getByRole("button", { name: "Play" }).click();
  await expect(p.getByRole("slider", { name: "Year" })).toHaveValue("2026", { timeout: 15_000 });
  await expect(p.getByRole("button", { name: "Play" })).toBeVisible();

  await p.getByRole("button", { name: "Hide all" }).click();
  await expect(p.getByText("Every country is switched off.")).toBeVisible();
  await p.getByRole("button", { name: "Show all" }).click();
  await p.getByText(/Table of all/).click();
  await expect(p.getByRole("cell", { name: "Australia" })).toBeVisible();
});

test("wealth: upload, year prompt, errors, remove", async ({ page }) => {
  await page.goto("/#wealth");
  const p = panel(page, "wealth");
  await expect(p.getByTestId("sources")).toContainText("No data for 2023–2026");
  await p.getByRole("slider", { name: "Year" }).fill("2010");
  await settle(page);
  await shot(page, "wealth-2010");
  await p.getByRole("slider", { name: "Year" }).fill("2026");
  await expect(p.getByRole("slider", { name: "Year" })).toHaveValue("2022");

  const file = (name: string, text: string) => ({ name, mimeType: "text/csv", buffer: Buffer.from(text) });
  const input = p.locator("input[type=file]");
  await input.setInputFiles(file("bad.csv", "a,b\n1,2"));
  await expect(p.getByRole("alert")).toContainText("Country");

  await input.setInputFiles(file("test-table.csv", 'Location,Median wealth\nAustralia,"200,000"\nBelgium,150000\nNowhere,1\n'));
  await p.getByLabel(/Which year-end/).fill("2025");
  await p.getByRole("button", { name: "Load" }).click();
  await expect(p.getByRole("alert")).toHaveCount(0);
  await expect(p.getByTestId("upload-status")).toContainText("2 countries, 2025");
  await expect(p.getByText(/Nowhere/)).toBeVisible();
  await expect(p.getByTestId("sources")).toContainText("may not be a real change");
  await p.getByRole("slider", { name: "Year" }).fill("2025");
  await settle(page);
  await shot(page, "wealth-upload-2025");
  const tip = await openRow(page, "wealth");
  await expect(tip).toContainText("$200,000");
  await p.getByLabel("Show only this file").check();
  await expect(p.getByTestId("sources")).not.toContainText("Databook");
  await p.getByRole("button", { name: "Remove" }).click();
  await expect(p.getByRole("slider", { name: "Year" })).toHaveValue("2022");

  // A real drop event, not only the file picker.
  await p.getByText("Drop a file here").evaluate((el) => {
    const data = new DataTransfer();
    data.items.add(new File(["Country,2024\nFrance,5\n"], "dropped.csv"));
    el.closest("label")!.dispatchEvent(new DragEvent("drop", { dataTransfer: data, bubbles: true, cancelable: true }));
  });
  await expect(p.getByTestId("upload-status")).toContainText("dropped.csv");
});

test("size filters", async ({ page }) => {
  await page.goto("/");
  const p = panel(page, "misery");
  const height = () => p.locator("canvas").evaluate((c) => c.clientHeight);
  await settle(page);
  const full = await height();
  await p.getByLabel("Population").selectOption({ label: "50M+" });
  await expect(p.getByRole("switch", { name: "Belarus" })).toHaveCount(0);
  await expect(p.getByRole("switch", { name: "Australia" })).toBeVisible();
  await expect(p.getByTestId("sources")).toContainText("NGDPD");
  await expect(p.getByTestId("sources")).toContainText("population 50M+ (IMF, 2025), plus Australia.");
  await settle(page);
  await shot(page, "misery-50m");
  await expect(await openRow(page, "misery")).toContainText("Türkiye");
  await p.getByRole("button", { name: "Close" }).click();

  await p.getByLabel("Economy (GDP)").selectOption({ label: "$1T+" });
  await expect(p.getByRole("switch", { name: "South Africa" })).toHaveCount(0);
  await p.getByLabel("Population").selectOption({ label: "100M+" });
  await settle(page);
  expect(await height()).toBeLessThan(full);
  await shot(page, "misery-100m-1t");
  await p.getByRole("button", { name: "Play" }).click();
  await expect(p.getByRole("slider", { name: "Year" })).toHaveValue("2026", { timeout: 20_000 });

  const download = page.waitForEvent("download", { timeout: 110_000 });
  await p.getByRole("button", { name: "Make GIF" }).click();
  if (shots) await (await download).saveAs(`${shots}/filtered.gif`);
  else await download;

  await p.getByLabel("Population").selectOption("0");
  await p.getByLabel("Economy (GDP)").selectOption("0");
  await expect(p.getByRole("switch", { name: "Belarus" })).toHaveCount(1);
  await expect(p.getByTestId("sources")).not.toContainText("NGDPD");
  await settle(page);
  expect(await height()).toBe(full);
});

for (const id of ["misery", "wealth"])
  test(`${id}: GIF downloads`, async ({ page }) => {
    await page.goto(`/#${id}`);
    const p = panel(page, id);
    const button = p.getByRole("button", { name: "Make GIF" });
    await button.click();
    await p.getByRole("button", { name: /Cancel/ }).click();
    await expect(button).toBeVisible();

    const started = Date.now();
    const download = page.waitForEvent("download", { timeout: 110_000 });
    await button.click();
    const file = await download;
    expect(file.suggestedFilename()).toMatch(/\.gif$/);
    const bytes = readFileSync(await file.path());
    expect(bytes.subarray(0, 6).toString()).toBe("GIF89a");
    if (shots) await file.saveAs(`${shots}/${file.suggestedFilename()}`);
    console.log(`${file.suggestedFilename()}: ${(bytes.length / 1e6).toFixed(1)} MB in ${Date.now() - started} ms`);
  });

test("tabs by keyboard, and a phone-sized screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("tab", { name: "Misery index" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(panel(page, "wealth")).toBeVisible();
  await expect(panel(page, "misery")).toBeHidden();
  await settle(page);
  await shot(page, "phone-wealth");
  await page.getByRole("tab", { name: "Misery index" }).click();
  await panel(page, "misery").getByRole("slider", { name: "Year" }).fill("2018");
  await settle(page);
  await shot(page, "phone-misery-2018");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
