import { expect, test } from "@playwright/test";

const screens = [
  { name: "small phone", width: 320, height: 568, phone: true, columns: 1 },
  { name: "phone", width: 390, height: 844, phone: true, columns: 1 },
  { name: "tablet", width: 768, height: 1024, phone: false, columns: 2 },
  { name: "small laptop", width: 1024, height: 640, phone: false, columns: 3 },
  { name: "desktop", width: 1440, height: 900, phone: false, columns: 3 },
];

for (const { name, width, height, phone, columns } of screens) {
  test(`cards fit a ${name}, closed and expanded`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/#work");
    const cards = page.getByRole("article");
    await expect(cards.last().locator("..")).toHaveCSS("opacity", "1");
    await expect(cards.last().locator("..")).toHaveCSS("transform", "none");

    const boxes = await cards.evaluateAll((all) => all.map((card) => card.getBoundingClientRect().toJSON()));
    for (const box of boxes) {
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(width);
    }
    expect(boxes.filter((box) => Math.abs(box.top - boxes[0].top) < 2)).toHaveLength(columns);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);

    await cards.first().getByRole("heading").click();
    const dialog = page.getByRole("dialog");
    const expanded = dialog.getByRole("article");
    await expect(expanded).toHaveCSS("transform", "none");

    const panel = (await expanded.boundingBox())!;
    expect(panel.x).toBeGreaterThanOrEqual(0);
    expect(panel.y).toBeGreaterThanOrEqual(0);
    expect(panel.x + panel.width).toBeLessThanOrEqual(width + 0.5);
    expect(panel.y + panel.height).toBeLessThanOrEqual(height + 0.5);
    expect(await dialog.evaluate((d) => d.scrollHeight - d.clientHeight)).toBeLessThanOrEqual(0);

    if (phone) {
      expect(panel.x).toBe(0);
      expect(panel.width).toBe(width);
      const close = (await dialog.getByRole("button", { name: "Close" }).boundingBox())!;
      expect(width - (close.x + close.width)).toBeCloseTo(16, 0);
      expect(close.y).toBeCloseTo(16, 0);
    }

    const video = (await expanded.getByRole("region", { name: "Video" }).boundingBox())!;
    expect(video.height / panel.height).toBeCloseTo(0.66, 2);
  });
}

test("a phone held sideways also gets the full width @touch", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto("/#work");
  await page.getByRole("article").first().getByRole("heading").click();
  const expanded = page.getByRole("dialog").getByRole("article");
  await expect(expanded).toHaveCSS("transform", "none");
  expect(await expanded.boundingBox()).toEqual({ x: 0, y: 0, width: 844, height: 390 });
});
