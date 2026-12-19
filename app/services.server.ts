import { createCookieSessionStorage, redirect } from "react-router";
import { randomUUID, timingSafeEqual, createHash } from "node:crypto";
import mongoose from "mongoose";
import nodemailer from "nodemailer";
import { z } from "zod";
import type { Server } from "socket.io";

declare global {
  var __portfolioKey: string | undefined;
  var portfolioIO: Server | undefined;
}
const env = process.env;
export const origin = new URL(
  env.APP_URL ||
    env.RENDER_EXTERNAL_URL ||
    "http://localhost:" + (env.PORT || 3000),
).origin;
if (
  env.NODE_ENV === "production" &&
  (!(env.APP_URL || env.RENDER_EXTERNAL_URL) ||
    !origin.startsWith("https:") ||
    (env.SESSION_SECRET?.length || 0) < 32)
)
  throw Error("Set HTTPS APP_URL and SESSION_SECRET (32+ characters)");
const secret =
  env.SESSION_SECRET ||
  globalThis.__portfolioKey ||
  (globalThis.__portfolioKey = randomUUID());
export const sessions = createCookieSessionStorage({
  cookie: {
    name: "portfolio",
    httpOnly: true,
    sameSite: "lax",
    secure: origin.startsWith("https:"),
    path: "/",
    maxAge: 28800,
    secrets: [secret],
  },
});
export async function identity(cookie?: string | null) {
  const session = await sessions.getSession(cookie);
  return {
    session,
    id: session.get("id") as string | undefined,
    admin: Number(session.get("until")) > Date.now(),
  };
}
export async function requireAdmin({ request }: { request: Request }) {
  if (!(await identity(request.headers.get("Cookie"))).admin)
    throw redirect("/login");
}
const digest = (s: string) => createHash("sha256").update(s).digest();
export function validPassword(value: unknown) {
  return (
    !!env.ADMIN_PASSWORD &&
    typeof value === "string" &&
    timingSafeEqual(digest(value), digest(env.ADMIN_PASSWORD))
  );
}
export const input = z.object({
  body: z.string().trim().min(1).max(1500),
  email: z.union([z.email().max(254), z.literal("")]).optional(),
  thread: z.uuid().optional(),
});
const schema = new mongoose.Schema({
  thread: { type: String, index: true },
  body: String,
  email: String,
  admin: Boolean,
  at: { type: Date, default: Date.now, index: true },
});
const Message = mongoose.models.Message || mongoose.model("Message", schema);
export const enabled = !!env.MONGODB_URI;
export async function connect() {
  if (!enabled) throw Error("Database unavailable");
  await mongoose.connect(env.MONGODB_URI!, { serverSelectionTimeoutMS: 3000 });
}
export type Entry = {
  id: string;
  thread: string;
  body: string;
  email?: string;
  admin: boolean;
  at: string;
};
export async function history(thread?: string): Promise<Entry[]> {
  await connect();
  const rows = await Message.find(thread ? { thread } : {})
    .sort({ at: -1 })
    .limit(100);
  return rows.reverse().map((m) => ({
    id: m.id,
    thread: m.thread,
    body: m.body,
    email: m.email,
    admin: m.admin,
    at: m.at.toISOString(),
  }));
}
export async function send(request: Request, staff = false) {
  const user = await identity(request.headers.get("Cookie"));
  const result = input.safeParse(Object.fromEntries(await request.formData()));
  if (!result.success || !user.id || (staff && !user.admin))
    return { error: "Check your message and email or reload your session." };
  const { body, email } = result.data;
  const thread = staff ? result.data.thread : user.id;
  if (!thread) return { error: "Select a conversation." };
  let recipient = env.NOTIFY_TO;
  try {
    await connect();
    if (staff)
      recipient = (
        await Message.findOne({
          thread,
          admin: false,
          email: { $gt: "" },
        }).sort({ at: -1 })
      )?.email;
    await Message.create({
      thread,
      body,
      email: staff ? undefined : email,
      admin: staff,
    });
  } catch {
    return { error: "Chat unavailable. Please retry later." };
  }
  globalThis.portfolioIO?.to(thread).to("staff").emit("sync");
  if (recipient && env.SMTP_URL && env.MAIL_FROM) {
    try {
      await nodemailer.createTransport(env.SMTP_URL).sendMail({
        from: env.MAIL_FROM,
        to: recipient,
        replyTo: staff ? undefined : email || undefined,
        subject: staff ? "Portfolio reply" : "New portfolio message",
        text: body,
      });
    } catch {
      return { sent: true, warning: "Saved, but email delivery failed." };
    }
  }
  return { sent: true };
}
