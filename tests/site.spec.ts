import { test, expect } from "@playwright/test";
import { briefs } from "../app/projects";
test("all project routes render distinct metadata and public descriptions", async ({
  request,
}) => {
  for (const p of briefs) {
    const response = await request.get("/projects/" + p.slug);
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain("<title>" + p.name.replaceAll("&", "&amp;"));
    expect(html).toContain('name="description"');
    expect(html).toContain("Architecture overview");
  }
});
test.beforeEach(async ({ page }) => {
  await page.route("https://**", (route) => route.abort());
});
test("portfolio and discovery", async ({ page }) => {
  await page.goto("/");
  const cube = page.locator(".cube");
  const start = await cube.getAttribute("style");
  await page.getByRole("button", { name: /whoami/ }).click();
  for (const name of [
    "SCSS",
    "Shopify Plus",
    "Liquid",
    "Custom Apps",
    "Jest",
    "Playwright",
    "Express",
  ])
    await expect(
      page.locator(".skills").getByRole("button", { name }),
    ).toBeVisible();
  await page.locator(".skills button").first().click();
  await expect(page.getByText(/Try again/)).toBeVisible();
  for (const name of [/Socket.IO/i, /MongoDB/, /Vitest/])
    await page.getByRole("button", { name }).click();
  await expect(cube).not.toHaveAttribute("style", start!);
  for (const note of (await page.locator("summary").all()).slice(0, 3))
    await note.click();
  await page.getByRole("button", { name: "xp += 25;" }).click();
  await expect(page.locator(".prize")).toBeVisible();
  await page.reload();
  await expect(page.locator(".xp")).toContainText("100 XP");
  await expect(page.getByText("Chat is currently offline.")).toBeVisible();
});
test("pointer depth respects reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const card = page.locator(".cards article").first();
  await card.hover({ position: { x: 40, y: 80 } });
  await expect
    .poll(() => card.evaluate((el) => getComputedStyle(el).transform))
    .toContain("matrix3d");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(card).toHaveCSS("transform", "none");
  await expect(page.locator(".hero .meteor")).toHaveCSS(
    "animation-name",
    "none",
  );
  await expect(page.locator(".cube")).toHaveCSS("transition-duration", "0s");
});
test("mobile layout and navigation", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByLabel("Menu").click();
  await page.getByRole("link", { name: "Skills", exact: true }).click();
  await expect(page).toHaveURL(/#skills/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
});
test("admin session", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/login/);
  await page.getByLabel("Password").fill("test-only");
  await page.getByText("Sign in").click();
  await expect(page.getByRole("heading", { name: "Inbox" })).toBeVisible();
  const editor = page.locator(".editor");
  await editor.locator("select").first().selectOption("coach");
  await expect(editor.getByRole("checkbox")).toBeVisible();
  await expect(
    editor.getByRole("button", { name: "Publish changes" }),
  ).toBeEnabled();
  await editor.getByLabel("Live website URL").fill("https://example.org");
  await editor
    .getByLabel("Screenshot URLs")
    .fill("https://example.org/a.png\nhttps://example.org/b.png");
  await editor.getByRole("checkbox").check();
  await editor.getByText("Publish changes").click();
  await expect(editor.getByRole("status")).toHaveText("COACH updated.");
  await page.goto("/projects/coach");
  await expect(
    page.getByRole("link", { name: "Live website" }),
  ).toHaveAttribute("href", "https://example.org");
  await page.getByLabel("Screenshot 2", { exact: true }).click();
  await expect(page.locator(".screen")).toHaveAttribute(
    "src",
    "https://example.org/b.png",
  );
  await page.goto("/admin");
  await editor.locator("select").first().selectOption("coach");
  await editor.getByLabel("Live website URL").clear();
  await editor.getByLabel("Screenshot URLs").clear();
  await editor.getByRole("checkbox").check();
  await editor.getByText("Publish changes").click();
  await expect(editor.getByRole("status")).toHaveText("COACH updated.");
  const html = await (await page.request.get("/projects/coach")).text();
  expect(html).not.toContain("https://example.org");
  await page.getByText("Sign out").click();
  await expect(page).toHaveURL("/");
  await page.goto("/admin");
  await expect(page).toHaveURL(/login/);
});
import { io } from "socket.io-client";
test("featured work, filters and project exploration", async ({ page }) => {
  await page.goto("/#projects");
  const cards = page.locator(".project-card");
  await expect(cards).toHaveCount(13);
  await page.getByRole("button", { name: "Shopify Plus", exact: true }).click();
  await expect(cards).toHaveCount(7);
  await page.getByLabel("Technology", { exact: true }).selectOption("GraphQL");
  await expect(cards).toHaveCount(1);
  await cards.first().getByText("View project").click();
  await expect(page).toHaveTitle(/Metafield Manager/);
  await expect(page.locator(".credit")).toContainText("Pepkor Speciality");
  await expect(page.locator("a[target=_blank]")).toHaveCount(0);
  await page.goto("/projects/omyquant");
  await expect(
    page.getByRole("link", { name: "Live website" }),
  ).toHaveAttribute("href", "https://omyquant.onrender.com/");
  await page.getByText("Architecture overview").click();
  await expect(page.locator(".architecture ol")).toBeVisible();
  await page.getByRole("link", { name: /YM Farm/ }).click();
  await expect(page.locator("h1")).toHaveText("YM Farm");
  await page.getByText("All projects").click();
  await expect(page.locator(".xp")).toContainText("25 XP");
  expect((await page.request.get("/projects/missing")).status()).toBe(404);
});
for (const width of [375, 1366]) {
  test("inline work photos at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const shots = page.locator("figure.shot img");
    await expect(shots).toHaveCount(10);
    await expect(
      page.locator(
        'a:has(.shot),button:has(.shot),a[download]:not([href="/cv"])',
      ),
    ).toHaveCount(0);
    for (const shot of await shots.all()) {
      await shot.scrollIntoViewIfNeeded();
      await shot.evaluate((img: HTMLImageElement) => img.decode());
    }

    const reel = page.locator(".reel");
    const current = reel.locator('[data-offset="0"] figcaption');
    await expect(current).toHaveText("Guild presentation");
    expect(
      await reel.locator(".stage").evaluate((el) => el.clientHeight),
    ).toBeLessThanOrEqual(460);
    await reel.getByLabel("Next moment").click();
    await expect(current).toHaveText("A second opinion");
    await page.keyboard.press("ArrowLeft");
    await expect(current).toHaveText("Guild presentation");
    await reel.getByLabel("Show EPF hackathon").click();
    await reel.getByLabel("Previous moment").click();
    await expect(current).toHaveText("In the editor");
    await reel.locator(".cta").click();
    await expect(page).toHaveURL(/#projects$/);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  });
}
test("visitor cookie authorizes a same-origin socket", async ({
  request,
  baseURL,
}) => {
  const response = await request.get("/");
  const cookie = response.headers()["set-cookie"].split(";")[0];
  const socket = io(baseURL!, {
    transports: ["websocket"],
    extraHeaders: { Origin: baseURL!, Cookie: cookie },
    reconnection: false,
  });
  try {
    await new Promise<void>((resolve, reject) => {
      socket.once("sync", () => resolve());
      socket.once("connect_error", reject);
    });
  } finally {
    socket.close();
  }
});
