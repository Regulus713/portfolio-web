import { expect, type Page, test } from "@playwright/test";

const card = (page: Page, title: string) => page.getByRole("article").filter({ hasText: title });
const video = (page: Page, title: string) => page.getByLabel(`${title} preview video`);
const time = (page: Page, title: string) => video(page, title).evaluate((v: HTMLVideoElement) => v.currentTime);
const preview = (page: Page, title: string) => card(page, title).getByRole("button", { name: `Preview ${title}` });
const dialog = (page: Page) => page.getByRole("dialog");
const openButton = (page: Page) => page.getByRole("button", { name: /open the letter/i });
const focusLayer = (page: Page) => page.getByTestId("backdrop-focus");

async function openLetter(page: Page) {
  await page.goto("/");
  await openButton(page).click();
  await expect(page.getByTestId("letter")).toHaveCSS("opacity", "0");
  await page.getByRole("button", { name: "See my projects" }).click();
  // the page scrolls under the resting cursor, so park it away from the cards
  await page.mouse.move(2, 2);
  // wait for the cards to finish dealing out
  await expect(page.getByRole("article").last().locator("..")).toHaveCSS("opacity", "1");
  await page.waitForTimeout(500);
}

async function clickAway(page: Page) {
  const { height } = page.viewportSize()!;
  await page.mouse.click(5, height - 5);
}

test("unfolds the letter into project cards", async ({ page }) => {
  const videoRequests: string[] = [];
  page.on("request", (request) => /\.(mp4|webm)$/.test(request.url()) && videoRequests.push(request.url()));

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("AI Developer");
  await expect(page.getByRole("region", { name: "Selected work" })).toHaveAttribute("inert", "");

  await openLetter(page);
  await expect(page.getByRole("article")).toHaveCount(3);
  expect(videoRequests).toEqual([]);
});

test("header bar comes to life with contacts once the letter unfolds", async ({ page }) => {
  const header = page.locator("header");
  const transparent = "rgba(0, 0, 0, 0)";

  await page.goto("/");
  await expect(header).toHaveCSS("background-color", transparent);
  await expect(header.getByRole("navigation")).toHaveCSS("opacity", "0");

  await openButton(page).click();
  await expect(header).not.toHaveCSS("background-color", transparent);
  await expect(header).toHaveCSS("animation-name", "header-wake");
  await expect(header.getByRole("link", { name: "555-010-0199" })).toHaveAttribute("href", "tel:+15550100199");
  await expect(header.getByRole("link", { name: "test@example.com" })).toHaveAttribute(
    "href",
    "mailto:test@example.com",
  );
});

test("letter is 20% larger, keeps its font size and does not resize on unfold", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const size = () => openButton(page).evaluate((b: HTMLElement) => [b.offsetWidth, b.offsetHeight]);

  // the original letter was 544px wide with 245px panels
  expect(await size()).toEqual([653, 294]);
  const fontSize = await page.getByText("Click to unfold").evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
  expect(fontSize).toBeCloseTo(544 * 0.038, 1);

  await openButton(page).click();
  const letter = page.getByTestId("letter");
  await expect(letter).toHaveCSS("opacity", "0");
  await expect(letter).toHaveCSS("transform", "none");
  expect(await size()).toEqual([653, 294]);
});

test("long job title is centred within margins on the folded letter", async ({ page }) => {
  await page.goto("/");
  const title = page.getByText("AI Full-Stack Developer / Agentic AI Developer").last();
  const lines = await title.evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const paper = element.parentElement!.getBoundingClientRect();
    return [...range.getClientRects()].map((line) => [line.left - paper.left, paper.right - line.right]);
  });

  for (const [left, right] of lines) {
    expect(left).toBeGreaterThan(30);
    expect(right).toBeGreaterThan(30);
    // trailing letter-spacing puts each line slightly off true centre
    expect(Math.abs(left - right)).toBeLessThan(12);
  }
});

test("shows the tech stack between the description and the cards", async ({ page }) => {
  await openLetter(page);
  const stack = page.getByRole("list", { name: "Tech stack" });
  await expect(stack.getByRole("listitem")).toHaveText(["Next.js", "TypeScript", "React", "PostgreSQL", "Prisma"]);

  const circles = await stack.locator("li > span:first-child").evaluateAll((elements) =>
    elements.map((element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return { x, y, width, height, radius: parseFloat(getComputedStyle(element).borderRadius), svg: !!element.querySelector("svg path") };
    }),
  );
  for (const circle of circles) {
    expect(circle).toMatchObject({ width: 70, height: 70, svg: true });
    expect(circle.radius).toBeGreaterThanOrEqual(35);
  }
  for (const [index, circle] of circles.slice(1).entries()) {
    expect(circle.x - (circles[index].x + circles[index].width)).toBeCloseTo(20, 0);
  }

  const intro = (await page.getByRole("region", { name: "Selected work" }).locator("p").first().boundingBox())!;
  const list = (await stack.boundingBox())!;
  const firstCard = (await card(page, "Phantom").boundingBox())!;
  expect(list.y).toBeGreaterThan(intro.y + intro.height);
  expect(list.y + list.height).toBeLessThan(firstCard.y);
});

test("hover spotlights one card", async ({ page }) => {
  await openLetter(page);
  await expect(focusLayer(page)).toHaveCSS("opacity", "0");
  await card(page, "Phantom").hover();

  await expect(focusLayer(page)).toHaveCSS("opacity", "1");
  await expect(card(page, "Phantom")).toHaveCSS("scale", "1.08");
  await expect(card(page, "Lens")).toHaveCSS("filter", /blur\(4px\)/);
  await expect(preview(page, "Phantom")).toHaveCSS("opacity", "1");
});

test("plays a preview and rewinds it on click-away", async ({ page }) => {
  await openLetter(page);
  await card(page, "Phantom").hover();
  await preview(page, "Phantom").click();
  await expect.poll(() => time(page, "Phantom")).toBeGreaterThan(0.3);

  await page.mouse.move(5, 300);
  await expect(card(page, "Phantom")).toHaveAttribute("data-active", "true");

  await clickAway(page);
  await expect(card(page, "Phantom")).toHaveAttribute("data-active", "false");
  await expect.poll(() => time(page, "Phantom")).toBeLessThan(0.05);
  await expect(video(page, "Phantom")).toHaveCSS("opacity", "0");
});

test("offers a replay when the video ends", async ({ page }) => {
  await openLetter(page);
  await card(page, "Phantom").hover();
  await preview(page, "Phantom").click();
  const replay = card(page, "Phantom").getByRole("button", { name: "Replay Phantom" });
  await expect(replay).toBeVisible({ timeout: 15_000 });
  await replay.click();
  await expect(card(page, "Phantom").getByRole("button", { name: "Stop Phantom" })).toBeVisible();
});

test("expanding a card stops the preview that was playing", async ({ page }) => {
  await openLetter(page);
  await card(page, "Phantom").hover();
  await preview(page, "Phantom").click();
  await expect.poll(() => time(page, "Phantom")).toBeGreaterThan(0.2);

  await card(page, "Lens").getByRole("heading").click();
  await expect(dialog(page)).toBeVisible();
  await expect.poll(() => video(page, "Phantom").evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  await expect.poll(() => time(page, "Phantom")).toBeLessThan(0.05);
});

test("a clicked card expands to 250% with video, description and details", async ({ page }) => {
  // large enough for 250% to fit without being capped
  await page.setViewportSize({ width: 1920, height: 1600 });
  await openLetter(page);
  const size = (element: HTMLElement) => ({ width: element.offsetWidth, height: element.offsetHeight });
  const original = await card(page, "Phantom").evaluate(size);
  await card(page, "Phantom").getByText("a real-time collaborative").click();

  const expanded = dialog(page).getByRole("article");
  const actual = await expanded.evaluate(size);
  expect(actual.width).toBeCloseTo(original.width * 2.5, -1);
  expect(actual.height).toBeCloseTo(original.height * 2.5, -1);

  const section = expanded.getByRole("region", { name: "Video" });
  expect((await section.evaluate(size)).height / actual.height).toBeCloseTo(0.66, 2);
  await expect.poll(async () => (await section.boundingBox())!.y - (await expanded.boundingBox())!.y).toBeCloseTo(0, 0);

  // measure only once the card has finished growing
  await expect(expanded).toHaveCSS("transform", "none");

  // title, then summary, then the tech tags sitting just above the links
  const title = (await expanded.getByRole("heading", { name: "Phantom" }).boundingBox())!;
  const summary = (await expanded.getByText("a real-time collaborative").boundingBox())!;
  const tags = (await expanded.getByRole("list").boundingBox())!;
  const link = (await expanded.getByRole("link", { name: "Live" }).boundingBox())!;
  const panel = (await expanded.boundingBox())!;
  expect(summary.y).toBeGreaterThan(title.y + title.height);
  expect(tags.y).toBeGreaterThanOrEqual(summary.y + summary.height);
  expect(link.y - (tags.y + tags.height)).toBeLessThan(32);
  expect(panel.y + panel.height - (link.y + link.height)).toBeLessThan(40);

  const player = section.getByLabel("Phantom project video");
  await expect(player).toHaveAttribute("controls", "");
  await player.evaluate((v: HTMLVideoElement) => v.play());
  await expect.poll(() => player.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0.2);
});

test("the expanded card closes by its cross, Escape or clicking outside", async ({ page }) => {
  await openLetter(page);
  const close = dialog(page).getByRole("button", { name: "Close" });
  const expand = () => card(page, "Phantom").getByRole("heading").click();

  await expand();
  await expect(close.locator("svg.lucide-x")).toBeVisible();
  await page.waitForTimeout(400);
  const panel = (await dialog(page).getByRole("article").boundingBox())!;
  const cross = (await close.boundingBox())!;
  expect(panel.x + panel.width - (cross.x + cross.width)).toBeCloseTo(16, 0);
  expect(cross.y - panel.y).toBeCloseTo(16, 0);
  await close.click();
  await expect(dialog(page)).toHaveCount(0);

  await expand();
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toHaveCount(0);
  await expect(page.getByTestId("letter")).toHaveCSS("opacity", "0");

  await expand();
  await page.mouse.click(5, 300);
  await expect(dialog(page)).toHaveCount(0);
});

test("the expanded card works from the keyboard", async ({ page }) => {
  await openLetter(page);
  const opener = card(page, "Lens").getByRole("button", { name: /^Lens ?, show details$/ });
  await opener.focus();
  await page.keyboard.press("Enter");
  await expect(dialog(page).getByRole("button", { name: "Close" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(dialog(page)).toHaveCount(0);
  await expect(opener).toBeFocused();
});
test("explains when a video cannot be loaded", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "WebKit media requests bypass Playwright's request interception");
  await page.route(/\.(mp4|webm)$/, (route) => route.abort());
  await openLetter(page);
  await card(page, "Phantom").hover();
  await preview(page, "Phantom").click();
  await expect(card(page, "Phantom").getByRole("status")).toContainText("could not be played");
});

test("works from the keyboard", async ({ page }) => {
  await page.goto("/");
  await openButton(page).focus();
  await page.keyboard.press("Enter");
  const region = page.getByRole("region", { name: "Selected work" });
  const aboutPage = page.getByRole("region", { name: /^About/ });
  await expect(aboutPage).toBeFocused();
  await aboutPage.getByRole("button", { name: "See my projects" }).press("Enter");
  await expect(region).toBeFocused();
  await page.waitForTimeout(1500);

  await preview(page, "Phantom").focus();
  await expect(card(page, "Phantom")).toHaveAttribute("data-active", "true");
  await page.keyboard.press("Enter");
  await expect.poll(() => time(page, "Phantom")).toBeGreaterThan(0.2);

  await page.keyboard.press("Escape");
  await expect.poll(() => time(page, "Phantom")).toBeLessThan(0.05);
  await page.keyboard.press("Escape");
  await expect(openButton(page)).toBeFocused();
  await expect(region).toHaveAttribute("inert", "");
});

test("folds the letter back up", async ({ page }) => {
  await openLetter(page);
  await page.getByRole("button", { name: "Fold letter" }).click();
  await expect(page.getByTestId("letter")).toHaveCSS("opacity", "1");
  await openButton(page).click();
  await expect(page.getByTestId("letter")).toHaveCSS("opacity", "0");
});

test("/#work skips the letter", async ({ page }) => {
  await page.goto("/#work");
  await expect(page.getByTestId("letter")).toHaveCSS("opacity", "0");
  await expect(card(page, "Relay")).toBeVisible();
  await page.getByRole("button", { name: "Fold letter" }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("respects reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openLetter(page);
  await card(page, "Phantom").hover();
  await expect(focusLayer(page)).toHaveCSS("opacity", "1");
  await expect(card(page, "Phantom")).toHaveCSS("scale", /^(none|1)$/);
});

test("touch can preview in place or expand the card @touch", async ({ page }) => {
  await page.goto("/");
  await openButton(page).tap();
  await expect(page.getByTestId("letter")).toHaveCSS("opacity", "0");
  await page.getByRole("button", { name: "See my projects" }).tap();
  await page.waitForTimeout(1500);

  await preview(page, "Phantom").tap();
  await expect.poll(() => time(page, "Phantom")).toBeGreaterThan(0.2);

  await page.getByRole("region", { name: "Selected work" }).locator("p").first().tap();
  await expect(card(page, "Phantom")).toHaveAttribute("data-active", "false");
  await expect.poll(() => time(page, "Phantom")).toBeLessThan(0.05);


  await card(page, "Phantom").getByRole("heading").tap();
  await expect(dialog(page)).toBeVisible();
  await dialog(page).getByRole("button", { name: "Close" }).tap();
  await expect(dialog(page)).toHaveCount(0);
});
