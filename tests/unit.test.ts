import { acknowledgement, chatEmail } from "../app/email.server.ts";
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
import { parseReply } from "../app/inbox.server";
import { loadChat, send, receiveReply } from "../app/services.server";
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
        body: "Hello Liyema",
        thread: crypto.randomUUID(),
        email: "guest@example.org",
      }),
    });
  const mail = vi
    .fn()
    .mockResolvedValue({ accepted: ["recipient@example.org"] });
  const room = { to: vi.fn().mockReturnThis(), emit: vi.fn() };
  vi.stubGlobal("portfolioIO", room);
  vi.stubEnv("IMAP_HOST", "");
  vi.stubEnv("NOTIFY_TO", "owner@example.org");
  vi.stubEnv("MAIL_FROM", "app@example.org");
  vi.stubEnv("SMTP_HOST", "smtp.example.org");
  vi.stubEnv("SMTP_PORT", "587");
  vi.stubEnv("SMTP_SECURE", "false");
  vi.stubEnv("SMTP_USER", "username@example.org");
  vi.stubEnv("SMTP_PASSWORD", "test@pass#word");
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
    expect(nodemailer.createTransport).toHaveBeenCalledWith({
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 20000,
      host: "smtp.example.org",
      port: 587,
      secure: false,
      requireTLS: true,
      auth: { user: "username@example.org", pass: "test@pass#word" },
    });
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
    expect(mail.mock.calls[1][0]).toMatchObject({
      to: "guest@example.org",
      subject: "Your message has been sent to Lindile Moses Yabo",
      html: expect.stringContaining("Shopify storefronts"),
      text: expect.stringContaining("custom and private apps"),
    });
    expect(mail.mock.calls[0][0].subject).toBe(
      "New portfolio message | Lindile Moses Yabo",
    );
    mail.mockClear();
    vi.stubEnv("SMTP_PORT", "465");
    vi.stubEnv("SMTP_SECURE", "true");
    await send(request());
    expect(nodemailer.createTransport).toHaveBeenLastCalledWith(
      expect.objectContaining({ port: 465, secure: true, requireTLS: false }),
    );

    vi.stubEnv("IMAP_HOST", "imap.example.org");
    vi.stubEnv("IMAP_USER", "chat@example.org");
    vi.stubEnv("IMAP_PASSWORD", "test");
    const records: any[] = [];
    save.mockImplementation((async (row: any) => {
      if (row._id && records.some((m) => m._id === row._id))
        throw { code: 11000 };
      records.push(row);
    }) as any);
    vi.spyOn(mongoose.models.Message, "findOne").mockImplementation(((
      filter: any,
    ) => ({
      select: async () =>
        records.find(
          (m) =>
            m.replyHash === filter.replyHash &&
            m.replySender === filter.replySender,
        ),
    })) as any);
    await send(request());
    const target = mail.mock.calls[2][0].replyTo;
    expect(target).toMatch(/^chat\+[a-f0-9]{28}@example\.org$/);
    const inbound = (await parseReply(
      Buffer.from(
        [
          "From: owner@example.org",
          "To: " + target,
          "Message-ID: <one@example.org>",
          "",
          "Thanks!",
        ].join("\r\n"),
      ),
    ))!;
    await receiveReply({ ...inbound, from: "wrong@example.org" });
    await receiveReply({
      ...inbound,
      headers: new Map([["auto-submitted", "auto-replied"]]),
    });
    expect(records).toHaveLength(1);
    await receiveReply(inbound);
    await receiveReply(inbound);
    expect(records).toHaveLength(2);
    expect(records[1]).toMatchObject({
      admin: true,
      body: "Thanks!",
      thread: visitor,
    });
    expect(mail.mock.calls[4][0].to).toBe("guest@example.org");
    await receiveReply({
      to: mail.mock.calls[4][0].replyTo,
      id: "two",
      from: "guest@example.org",
      text: "Great!\n> Thanks!",
      headers: new Map(),
    });
    expect(records[2]).toMatchObject({
      admin: false,
      body: "Great!",
      thread: visitor,
      email: "guest@example.org",
    });
    expect(mail.mock.calls[5][0].to).toBe("owner@example.org");
    expect(room.emit).toHaveBeenCalledTimes(5);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    mail.mockRejectedValueOnce(
      Object.assign(new Error("private response"), {
        code: "EAUTH",
        responseCode: 535,
      }),
    );
    expect(await send(request())).toMatchObject({
      sent: true,
      warning: "Saved, but email delivery failed.",
    });
    expect(warn).toHaveBeenCalledWith("[mail] SMTP failed", "EAUTH", 535);
    vi.stubEnv("NOTIFY_TO", "");
    await send(request());
    expect(mail.mock.calls[8][0].to).toBe("guest@example.org");
    vi.stubEnv("SMTP_PASSWORD", "");
    expect(await send(request())).toMatchObject({
      sent: true,
      warning: expect.any(String),
    });
    expect(warn).toHaveBeenCalledWith(
      "[mail] skipped, missing",
      "SMTP_PASSWORD",
    );
    expect(mail).toHaveBeenCalledTimes(9);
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

test("chat reports the database failure without exposing connection details", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(mongoose, "connect").mockRejectedValue(
    new Error("bad auth : authentication failed secret-value"),
  );
  try {
    expect(await loadChat()).toBeNull();
    expect(log.mock.calls).toEqual([["[chat]", "authentication failed"]]);
  } finally {
    vi.restoreAllMocks();
  }
});

test("email templates escape visitor content and keep private text out of confirmations", () => {
  const note = chatEmail(
    false,
    "<img src=x>\nPrivate & personal",
    undefined,
    "https://example.org",
  );
  expect(note.html).toContain("&lt;img src=x&gt;<br>Private &amp; personal");
  expect(note.text).toContain("Private & personal");
  expect(acknowledgement().html).not.toContain("Private & personal");
  expect(acknowledgement().html).not.toContain("/admin");
});

import { simpleParser } from "mailparser";
test("acknowledgement embeds the profile photo and hides an unavailable CV", async () => {
  vi.stubEnv("CV_PATH", "missing-test-cv.pdf");
  try {
    const email = acknowledgement();
    const transport = nodemailer.createTransport({
      streamTransport: true,
      buffer: true,
    });
    const sent = await transport.sendMail({
      ...email,
      from: "portfolio@example.org",
      to: "visitor@example.org",
    });
    const parsed = await simpleParser(sent.message);
    expect(parsed.attachments).toHaveLength(1);
    expect(parsed.attachments[0].contentType).toBe("image/jpeg");
    expect(parsed.html).toContain("data:image/jpeg;base64,");
    expect(email.html).not.toContain("/cv");
    expect(email.text).not.toContain("/cv");
    expect(
      chatEmail(false, "Hello", undefined, "https://example.org"),
    ).not.toHaveProperty("attachments");
  } finally {
    vi.unstubAllEnvs();
  }
});

test("personal acknowledgements match email usernames and include the photo", () => {
  for (const name of [
    "Liema",
    "LIAM",
    "Mniki",
    "Liyema.Mniki",
    "liyema23",
    "liyemamniki",
  ]) {
    const note = acknowledgement(name + "@example.org");
    expect(note.html).toContain("For Liyema Mniki");
    expect(note.text).toContain("I love you");
    expect(note.attachments).toHaveLength(1);
    expect(note.html).not.toContain("Explore my projects");
    expect(note.html).not.toContain("/cv");
  }
  for (const recipient of [
    "william@example.org",
    "liamson@example.org",
    "guest@liyema.org",
    "guest+mniki@example.org",
    "Hello Liyema",
  ])
    expect(acknowledgement(recipient).text).not.toContain("Liyema");
});
