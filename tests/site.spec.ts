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
  await expect(page.locator(".hero h1")).toContainText("Lindile Moses Yabo");
  for (const name of [
    "SCSS",
    "GraphQL",
    "REST APIs",
    "Shopify Plus",
    "Liquid",
    "Custom Apps",
    "Jest",
    "Playwright",
    "Express",
  ])
    await expect(page.locator(".skills li", { hasText: name })).toBeVisible();
  await page.locator(".hero .cta").click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.locator(".xp,.quest")).toHaveCount(0);
  await expect(page.getByLabel("Message", { exact: true })).toBeVisible();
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
  await expect(cards).toHaveCount(12);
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
  expect((await page.request.get("/projects/missing")).status()).toBe(404);
});
test("hero carousel advances and pauses", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const reel = page.locator(".hero .reel");
  const slide = reel.locator('[data-offset="0"] figcaption');
  await expect(slide).toHaveText("A second opinion", { timeout: 8500 });
  await reel.getByLabel("Pause slideshow").click();
  await page.mouse.move(0, 0);
  await reel.getByLabel("Play slideshow").waitFor();
  await page.waitForTimeout(5300);
  await expect(slide).toHaveText("A second opinion");
  await reel.getByLabel("Show Around the table").click();
  await expect(slide).toHaveText("Around the table");
});
for (const width of [375, 1366]) {
  test("inline work photos at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const shots = page.locator("figure.shot img");
    await expect(shots).toHaveCount(13);
    await expect(page.locator(".postcards img[alt*='coastal']")).toHaveCount(1);
    await expect(page.locator(".reel .lindile")).toHaveCount(0);
    await expect(
      page.locator(
        'a:has(.shot),button:has(.shot),a[download]:not([href="/cv"])',
      ),
    ).toHaveCount(0);
    for (const shot of await page.locator(".wrap figure.shot img").all()) {
      await shot.scrollIntoViewIfNeeded();
      await shot.evaluate((img: HTMLImageElement) => img.decode());
    }

    const reel = page.locator(".reel");
    const current = reel.locator('[data-offset="0"] figcaption');
    await expect(current).toHaveText("Around the table");
    for (const dot of await reel.locator(".reel-nav button").all()) {
      await dot.click();
      await reel
        .locator('[data-offset="0"] img')
        .evaluate((img: HTMLImageElement) => img.decode());
    }
    await reel.getByLabel("Show Around the table").click();
    const photo = await reel.locator('[data-offset="0"]').boundingBox();
    const cta = await reel.locator(".cta").boundingBox();
    expect(photo?.x).toBe(0);
    expect(photo?.width).toBe(width);
    expect(cta!.y).toBeGreaterThan(photo!.y);
    const hero = await reel.locator(".stage").boundingBox();
    expect(cta!.y + cta!.height).toBeLessThan(hero!.y + hero!.height);
    if (width > 850)
      expect(cta!.y + cta!.height).toBeLessThan(photo!.y + photo!.height);
    await expect(reel.locator(".stage button")).toHaveCount(0);
    await page.keyboard.press("ArrowRight");
    await expect(current).toHaveText("A second opinion");
    await page.keyboard.press("ArrowLeft");
    await expect(current).toHaveText("Around the table");
    await reel.getByLabel("Show EPF hackathon").click();
    await page.keyboard.press("ArrowLeft");
    await expect(current).toHaveText("In the editor");
    const stage = reel.locator(".hero-copy");
    await stage.dispatchEvent("touchstart", {
      touches: [{ identifier: 1, clientX: 230, clientY: 100 }],
    });
    await stage.dispatchEvent("touchend", {
      changedTouches: [{ identifier: 1, clientX: 70, clientY: 100 }],
    });
    await expect(current).toHaveText("EPF hackathon");
    await stage.dispatchEvent("touchstart", {
      touches: [{ identifier: 2, clientX: 70, clientY: 100 }],
    });
    await stage.dispatchEvent("touchend", {
      changedTouches: [{ identifier: 2, clientX: 230, clientY: 100 }],
    });
    await expect(current).toHaveText("In the editor");
    await page.locator(".hero .cta").click();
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

test("chat keeps a draft after a 503 and retries without navigating", async ({
  page,
}) => {
  await page.goto("/#contact");
  await expect(page.locator("#contact small")).toContainText("Connected");
  const draft = page.getByLabel("Message", { exact: true });
  await draft.fill("Hello from a visitor");
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/chat", async (route) => {
    if (route.request().method() === "POST") await pending;
    await route.fulfill({ status: 503, body: "Service unavailable" });
  });
  const submit = page.getByRole("button", { name: "Send message" });
  await submit.click();
  await expect(page.locator(".chat-spinner")).toBeVisible();
  await expect(page.locator(".chat-send")).toBeDisabled();
  release();
  await expect(page.getByText(/Delivery unconfirmed/)).toBeVisible();
  await expect(page.locator(".chat-spinner")).toHaveCount(0);
  await expect(draft).toHaveValue("Hello from a visitor");
  await expect(
    page.getByRole("button", { name: "Refresh conversation" }),
  ).toBeVisible();
  await page.unroute("**/chat");
  await submit.click();
  await expect(page.locator(".chat-history")).toContainText(
    "Hello from a visitor",
  );
  await expect(draft).toHaveValue("");
  await expect(page).toHaveURL(/#contact/);
});

test("numbered sections and pausable tech strip", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator(".portfolio h2 .index")).toHaveCount(6);
  const strip = page.locator(".tech-track").first();
  await page.getByLabel("Pause technology strip").click();
  await page.mouse.move(0, 0);
  await expect(strip).toHaveCSS("animation-play-state", "paused");
  await page.getByLabel("Play technology strip").click();
  await page.mouse.move(0, 0);
  await expect(strip).toHaveCSS("animation-play-state", "running");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(strip).toHaveCSS("animation-name", "none");
  await expect(page.locator(".glyphs i").first()).toHaveCSS(
    "animation-name",
    "none",
  );
});
