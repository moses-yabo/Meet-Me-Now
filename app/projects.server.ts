import mongoose from "mongoose";
import { z } from "zod";
import { connect, enabled } from "./services.server";
import { briefs, enterprise, statuses, type Project } from "./projects";

const publicUrl = z
  .string()
  .trim()
  .max(1024)
  .refine((value) => {
    if (!value) return true;
    try {
      const u = new URL(value);
      return (
        value.startsWith("https://") &&
        !/[\\\s]/.test(value) &&
        !u.username &&
        !u.password &&
        (!u.search ||
          (["youtube.com", "www.youtube.com"].includes(u.hostname) &&
            u.pathname === "/watch" &&
            /^\?v=[\w-]+$/.test(u.search))) &&
        !/(^|\.)(internal|intranet|corp|private|localhost|admin)(\.|$)/i.test(
          u.hostname,
        ) &&
        /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(u.hostname) &&
        !/(^|\.)(localhost|local|internal|corp|private|intranet|test|invalid|example|lan|myshopify\.com|admin\.shopify\.com)$/i.test(
          u.hostname,
        )
      );
    } catch {
      return false;
    }
  }, "Use public HTTPS URLs without credentials or query parameters.");
const line = z.string().trim().min(1).max(48);
const settings = z.object({
  status: z.enum(statuses),
  role: z.string().trim().min(1).max(600),
  stack: z.array(line).max(20),
  logo: publicUrl,
  coverImage: publicUrl,
  screenshots: z.array(publicUrl).max(16),
  liveUrl: publicUrl,
  repositoryUrl: publicUrl.refine(
    (s) => !s || /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/.test(s),
    "Use a public GitHub repository URL.",
  ),
  demoUrl: publicUrl,
  videoUrl: publicUrl,
  documentationUrl: publicUrl,
});
const model = new mongoose.Schema({
  _id: String,
  approved: Boolean,
  settings: mongoose.Schema.Types.Mixed,
});
const Publication =
  mongoose.models.Publication || mongoose.model("Publication", model);
export async function catalog() {
  let available = enabled;
  let rows: { _id: string; approved: boolean; settings: unknown }[] = [];
  if (enabled)
    try {
      await connect();
      rows = await Publication.find({}).lean().exec();
    } catch {
      available = false;
    }
  const projects: Project[] = briefs.map((brief) => {
    const record = rows.find((row) => row._id === brief.slug);
    const parsed = settings.safeParse(record?.settings);
    const overrides =
      parsed.success &&
      (brief.category !== enterprise || record?.approved === true)
        ? parsed.data
        : {};
    return {
      ...brief,
      status: statuses[0],
      logo: "",
      coverImage: "",
      screenshots: [],
      liveUrl: brief.liveUrl ?? "",
      repositoryUrl: "",
      demoUrl: "",
      videoUrl: "",
      documentationUrl: "",
      ...overrides,
    };
  });
  return { projects, available };
}
const split = (s: unknown) =>
  typeof s === "string"
    ? s
        .split(/[\n,]/)
        .map((item) => item.trim())
        .filter(Boolean)
    : [];
export async function publish(form: FormData) {
  const fields = Object.fromEntries(form);
  const brief = briefs.find((b) => b.slug === fields.slug);
  if (!brief) return { error: "Unknown project." };
  const approved = fields.approved === "on";
  if (brief.category === enterprise && !approved)
    return { error: "Confirm public approval for this internal project." };
  const result = settings.safeParse({
    ...fields,
    stack: split(fields.stack),
    screenshots:
      typeof fields.screenshots === "string"
        ? fields.screenshots
            .split(/\r?\n/)
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
  });
  if (!result.success) {
    const issue = result.error.issues[0];
    return { error: issue.path.join(" ") + " — " + issue.message };
  }
  try {
    await connect();
    await Publication.updateOne(
      { _id: brief.slug },
      { $set: { approved, settings: result.data } },
      { upsert: true },
    );
    return { saved: brief.name };
  } catch {
    return { error: "MongoDB unavailable. Changes were not saved." };
  }
}
