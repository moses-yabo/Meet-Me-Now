import { acknowledgement, chatEmail } from "./email.server.ts";
import { createCookieSessionStorage, redirect } from "react-router";
import {
  randomBytes,
  randomUUID,
  timingSafeEqual,
  createHash,
} from "node:crypto";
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
  replyHash: { type: String, index: true, sparse: true, select: false },
  replySender: { type: String, select: false },
  replyVisitor: { type: String, select: false },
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
// Never log the raw driver error. It can include credentials and hostnames.
export async function loadChat(thread?: string) {
  if (!enabled) {
    console.error("[chat] MONGODB_URI missing");
    return null;
  }
  try {
    return await history(thread);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const reason = /authentication failed|bad auth/i.test(message)
      ? "authentication failed"
      : /not authorized|unauthorized/i.test(message)
        ? "insufficient database permissions"
        : /querySrv|ENOTFOUND|EAI_AGAIN|queryTxt/i.test(message)
          ? "DNS lookup failed"
          : /certificate|TLS|SSL/i.test(message)
            ? "TLS connection failed"
            : /invalid scheme|connection string|URI malformed|unescaped/i.test(
                  message,
                )
              ? "invalid MongoDB URI"
              : error instanceof mongoose.Error.MongooseServerSelectionError ||
                  /timed out|ECONNREFUSED|IP address/i.test(message)
                ? "server unreachable, check Atlas IP access and cluster status"
                : "message query failed";
    console.error("[chat]", reason);
    return null;
  }
}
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
type SendResult =
  | { sent: true; warning?: string; error?: never }
  | { error: string; sent?: never; warning?: never };

export async function send(
  request: Request,
  staff = false,
): Promise<SendResult> {
  const user = await identity(request.headers.get("Cookie"));
  const result = input.safeParse(Object.fromEntries(await request.formData()));
  if (!result.success || !user.id || (staff && !user.admin))
    return { error: "Check your message and email or reload your session." };
  const { body, email } = result.data;
  const thread = staff ? result.data.thread : user.id;
  if (!thread) return { error: "Select a conversation." };

  return deliver(thread, body, staff, email);
}

export function inboundAddress() {
  if (!env.IMAP_HOST || !env.IMAP_USER || !env.IMAP_PASSWORD) return;
  const address = (env.IMAP_ADDRESS || env.IMAP_USER).trim().toLowerCase();
  if (
    z.email().safeParse(address).success &&
    !address.includes("+") &&
    address.split("@")[0].length <= 35
  )
    return address;
}

function logMailError(error: unknown) {
  // SMTP response text can contain addresses, so log only known error codes.
  const err = error as { code?: string; responseCode?: number };
  const code = [
    "EAUTH",
    "ETIMEDOUT",
    "ESOCKET",
    "ECONNECTION",
    "EDNS",
    "EENVELOPE",
    "EMESSAGE",
    "ETLS",
    "ECONNREFUSED",
  ].find((value) => value === err?.code);
  console.warn(
    "[mail] SMTP failed",
    code || "unknown",
    Number.isInteger(err?.responseCode) ? err.responseCode : "",
  );
}

function mailTransport() {
  const missing = [
    "SMTP_HOST",
    "SMTP_USER",
    "SMTP_PASSWORD",
    "MAIL_FROM",
  ].filter((key) => !env[key]?.trim());
  if (missing.length) {
    console.warn("[mail] skipped, missing", missing.join(", "));
    return;
  }
  const secure = env.SMTP_SECURE?.trim().toLowerCase() === "true";
  return nodemailer.createTransport({
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
    host: env.SMTP_HOST?.trim(),
    port: Number(env.SMTP_PORT || (secure ? 465 : 587)),
    secure,
    requireTLS: !secure,
    auth: { user: env.SMTP_USER?.trim(), pass: env.SMTP_PASSWORD },
  });
}
export async function checkMail() {
  try {
    if (!env.NOTIFY_TO?.trim()) console.warn("[mail] missing NOTIFY_TO");
    const transport = mailTransport();
    if (!transport) return;
    await transport.verify();
    console.info("[mail] SMTP login verified");
  } catch (error) {
    logMailError(error);
  }
}

async function deliver(
  thread: string,
  body: string,
  staff: boolean,
  email?: string,
  inboundId?: string,
): Promise<SendResult> {
  let visitor = email;
  const address = inboundAddress();
  const token = address ? randomBytes(14).toString("hex") : undefined;
  let recipient: string | undefined;
  try {
    await connect();
    if (!visitor && !inboundId && (staff || address))
      visitor = (
        await Message.findOne({
          thread,
          admin: false,
          email: { $gt: "" },
        }).sort({ at: -1 })
      )?.email;
    recipient = staff ? visitor : env.NOTIFY_TO;
    await Message.create({
      ...(inboundId ? { _id: inboundId } : {}),
      ...(token && recipient
        ? {
            replyHash: digest(token).toString("hex"),
            replySender: recipient.toLowerCase(),
            replyVisitor: visitor,
          }
        : {}),
      thread,
      body,
      email: staff ? undefined : email,
      admin: staff,
    });
  } catch (error) {
    if (inboundId && (error as { code?: number })?.code === 11000)
      return { sent: true };
    return { error: "Chat unavailable. Please retry later." };
  }
  globalThis.portfolioIO?.to(thread).to("staff").emit("sync");
  const acknowledge = !staff && !inboundId && !!email;
  if (!recipient && staff) return { sent: true };
  const transport = mailTransport();
  const warning = "Message saved. Email notification unavailable.";
  if (!transport) return { sent: true, warning };
  if (!recipient) console.warn("[mail] skipped, missing NOTIFY_TO");
  try {
    const sendEmail = async (
      to: string,
      content: ReturnType<typeof chatEmail>,
      kind: string,
      replyTo?: string,
    ) => {
      const info = await transport.sendMail({
        from: env.MAIL_FROM,
        to,
        replyTo,
        headers: {
          "Auto-Submitted":
            kind === "acknowledgement" ? "auto-replied" : "auto-generated",
          "X-Auto-Response-Suppress": "All",
        },
        ...content,
      });
      if (!info?.accepted?.length)
        throw Object.assign(new Error("No accepted recipient"), {
          code: "EENVELOPE",
        });
      console.info("[mail] SMTP accepted", kind);
    };
    const replyTo =
      address && token
        ? address.replace("@", "+" + token + "@")
        : staff
          ? undefined
          : email || undefined;
    const jobs = recipient
      ? [
          sendEmail(
            recipient,
            chatEmail(staff, body, email, origin),
            staff ? "visitor reply" : "owner notification",
            replyTo,
          ),
        ]
      : [];
    // Only acknowledge an address supplied on this web submission. Never echo unverified visitor content.
    if (acknowledge && email)
      jobs.push(sendEmail(email, acknowledgement(email), "acknowledgement"));
    const notification = Promise.allSettled(jobs).then((results) => {
      let failed = false;
      for (const result of results)
        if (result.status === "rejected") {
          failed = true;
          logMailError(result.reason);
        }
      return failed;
    });
    // Email delivery must not hold the chat response open after MongoDB has saved it.
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const status = await Promise.race([
        notification.then((failed) => (failed ? "failed" : "delivered")),
        new Promise<string>((resolve) => {
          timer = setTimeout(() => resolve("pending"), 3000);
        }),
      ]);
      if (status === "failed")
        return { sent: true, warning: "Saved, but email delivery failed." };
      if (status === "pending") {
        return {
          sent: true,
          warning: "Message saved. Email notification pending.",
        };
      }
    } finally {
      clearTimeout(timer);
    }
  } catch (error) {
    logMailError(error);
    return { sent: true, warning: "Saved, but email delivery failed." };
  }
  return recipient ? { sent: true } : { sent: true, warning };
}

export async function receiveReply(mail: {
  to: string;
  from: string;
  id: string;
  text: string;
  headers: Map<string, unknown>;
}) {
  const address = inboundAddress();
  if (!address) return;
  const [base, domain] = address.split("@");
  const target = mail.to.toLowerCase();
  const token = target.slice(base.length + 1).split("@")[0];
  if (
    !/^[a-f0-9]{28}$/.test(token) ||
    target !== base + "+" + token + "@" + domain
  )
    return;
  if (
    Array.from(mail.headers).some(([Name, raw]) => {
      const Value = String(raw);
      return (
        (/^auto-submitted$/i.test(Name) &&
          Value.trim().toLowerCase() !== "no") ||
        /^x-autoreply$|^x-autorespond$|^list-id$/i.test(Name) ||
        (/^precedence$/i.test(Name) && /bulk|list|junk/i.test(Value)) ||
        (/^x-spam-status$/i.test(Name) && /^yes/i.test(Value))
      );
    })
  )
    return;
  const text = mail.text;
  const body = text
    .split(/^(?:>.*|On .+ wrote:|[- ]*Original Message[- ]*|From: .+)$/im)[0]
    .trim();
  if (!body || body.length > 1500 || /\+[a-f0-9]{28}@/i.test(body)) return;
  await connect();
  const source = await Message.findOne({
    replyHash: digest(token).toString("hex"),
    replySender: mail.from.toLowerCase(),
    at: { $gt: new Date(Date.now() - 30 * 86400000) },
  }).select("+replyVisitor");
  if (
    !source ||
    (!source.admin && mail.from.toLowerCase() !== env.NOTIFY_TO?.toLowerCase())
  )
    return;
  // MongoDB's unique primary key makes provider retries idempotent.
  const id = digest("imap:" + token + mail.id)
    .toString("hex")
    .slice(0, 24);
  const result = await deliver(
    source.thread,
    body,
    !source.admin,
    source.replyVisitor,
    id,
  );
  if (result.warning)
    console.warn("Inbound chat saved but email delivery was not confirmed");
  if (result.error) throw Error("Chat unavailable");
}
