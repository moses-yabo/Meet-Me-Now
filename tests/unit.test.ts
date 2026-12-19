import { test, expect } from "vitest";
import { sessions, input, identity } from "../app/services.server";
test("rejects blank or oversized messages", () => {
  for (const body of ["  ", "x".repeat(1501)])
    expect(input.safeParse({ body }).success).toBe(false);
  expect(input.parse({ body: " hello " })).toEqual({ body: "hello" });
});
test("cookie round trip enforces expiry", async () => {
  const session = await sessions.getSession();
  for (const delta of [60000, -60000]) {
    session.set("until", Date.now() + delta);
    expect((await identity(await sessions.commitSession(session))).admin).toBe(
      delta > 0,
    );
  }
});
import { vi } from "vitest";
import mongoose from "mongoose";
import nodemailer from "nodemailer";
import { send } from "../app/services.server";
vi.hoisted(() => vi.stubEnv("MONGODB_URI", "mongodb://localhost/test"));
test("visitor cannot target another thread and the owner receives email", async () => {
  const visitor = crypto.randomUUID();
  const session = await sessions.getSession();
  session.set("id", visitor);
  const cookie = await sessions.commitSession(session);
  const request = () =>
    new Request("http://localhost/", {
      method: "POST",
      headers: { Cookie: cookie },
      body: new URLSearchParams({
        body: "Hello",
        thread: crypto.randomUUID(),
        email: "guest@example.org",
      }),
    });
  const mail = vi.fn();
  const room = { to: vi.fn().mockReturnThis(), emit: vi.fn() };
  vi.stubGlobal("portfolioIO", room);
  vi.stubEnv("NOTIFY_TO", "owner@example.org");
  vi.stubEnv("MAIL_FROM", "app@example.org");
  vi.stubEnv("SMTP_URL", "smtp://localhost");
  vi.spyOn(nodemailer, "createTransport").mockReturnValue({
    sendMail: mail,
  } as any);
  vi.spyOn(mongoose, "connect").mockResolvedValue(mongoose);
  const save = vi
    .spyOn(mongoose.models.Message, "create")
    .mockResolvedValue(undefined as any);
  try {
    expect(await send(request(), true)).toHaveProperty("error");
    expect(save).not.toHaveBeenCalled();
    expect(await send(request())).toEqual({ sent: true });
    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({ thread: visitor, admin: false }),
    );
    expect(room.to.mock.calls).toEqual([[visitor], ["staff"]]);
    expect(room.emit).toHaveBeenCalledWith("sync");
    expect(mail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "owner@example.org",
        replyTo: "guest@example.org",
      }),
    );
  } finally {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  }
});
import { catalog, publish } from "../app/projects.server";
import { briefs, enterprise } from "../app/projects";
test("all project links resolve and internal work needs approval", async () => {
  const ids = new Set(briefs.map((b) => b.slug));
  expect(ids.size).toBe(briefs.length);
  expect(briefs.filter((p) => p.category === enterprise)).toHaveLength(7);
  for (const p of briefs)
    for (const slug of p.related) expect(ids.has(slug)).toBe(true);
  const form = new FormData();
  form.set("slug", "coach");
  expect((await publish(form)).error).toMatch(/approval/);
});
test("publish validated settings and read only approved internal assets", async () => {
  const form = new FormData();
  for (const [key, value] of Object.entries({
    slug: "coach",
    role: "Developer",
    status: "Prototype",
    approved: "on",
    stack: "Shopify, RAG",
    liveUrl: "",
    videoUrl: "",
    demoUrl: "",
    repositoryUrl: "",
    documentationUrl: "",
    coverImage: "",
    logo: "",
    screenshots:
      "https://images.example.org/one.jpg\nhttps://images.example.org/two.jpg",
  }))
    form.set(key, value);
  for (const invalid of [
    "javascript:alert(1)",
    "https://localhost/admin",
    "https://127.0.0.1",
    "https://user:pw@example.org",
    "https://app.internal",
    "https://example.org/?secret=test",
  ]) {
    form.set("liveUrl", invalid);
    expect((await publish(form)).error).toContain("liveUrl");
  }
  form.set("liveUrl", "https://example.org/#access");
  const model = mongoose.models.Publication;
  vi.spyOn(mongoose, "connect").mockResolvedValue(mongoose);
  const update = vi.spyOn(model, "updateOne").mockResolvedValue({} as any);
  try {
    expect(await publish(form)).toEqual({ saved: "COACH" });
    const record = { _id: "coach", ...(update.mock.calls[0][1] as any).$set };
    vi.spyOn(model, "find").mockReturnValue({
      lean: () => ({ exec: async () => [record] }),
    } as any);
    const get = async () =>
      (await catalog()).projects.find((p) => p.slug === "coach")!;
    expect((await get()).screenshots).toHaveLength(2);
    expect((await get()).status).toBe("Prototype");
    expect((await get()).liveUrl).toBe("https://example.org/#access");
    record.approved = false;
    expect((await get()).liveUrl).toBe("");
  } finally {
    vi.restoreAllMocks();
  }
});
