import { expect, type Page, test } from "@playwright/test";

const about = (page: Page) => page.getByRole("region", { name: "About Raid Boudra" });
const work = (page: Page) => page.getByRole("region", { name: "Selected work" });
const openButton = (page: Page) => page.getByRole("button", { name: /open the letter/i });
const arrow = (page: Page) => page.getByRole("button", { name: "See my projects" });
const firstCard = (page: Page) => page.getByRole("article").first().locator("..");

test("the about page follows the unfolded letter, ahead of the projects", async ({ page }) => {
  await page.goto("/");
  await expect(about(page)).toHaveAttribute("inert", "");

  await openButton(page).click();
  await expect(about(page)).toBeFocused();
  await expect(about(page)).toBeInViewport();
  await expect(work(page)).not.toBeInViewport();
  for (const name of ["Who I am", "What I can do for you?", "Why you need me?", "My skills", "My experience"]) {
    await expect(about(page).getByRole("heading", { name })).toBeVisible();
  }
  // written on the same paper, in the same ink, as the letter
  const sheet = about(page).locator(".paper");
  await expect(sheet).toHaveCSS("background-color", "rgb(244, 237, 223)");
  await expect(sheet).toHaveCSS("color", "rgb(42, 35, 29)");
  expect(Number(await firstCard(page).evaluate((e) => getComputedStyle(e).opacity))).toBeLessThan(0.01);
});

test("the bottom arrow scrolls to the projects, which then deal out", async ({ page }) => {
  await page.goto("/");
  await openButton(page).click();
  await arrow(page).click();
  await expect(work(page)).toBeInViewport({ ratio: 0.5 });
  await expect(work(page)).toBeFocused();
  await expect(firstCard(page)).toHaveCSS("opacity", "1");

  // folding and reopening starts over at the about page
  await page.getByRole("button", { name: "Fold letter" }).click();
  await openButton(page).click();
  await expect(about(page)).toBeInViewport();
  expect(Number(await firstCard(page).evaluate((e) => getComputedStyle(e).opacity))).toBeLessThan(0.01);
});

test("/#work still goes straight to the projects", async ({ page }) => {
  await page.goto("/#work");
  await expect(work(page)).toBeInViewport({ ratio: 0.5 });
  await expect(firstCard(page)).toHaveCSS("opacity", "1");
});
