import { useState } from "react";
import "./projects.scss";
import { useFetcher } from "react-router";
import { enterprise, links, statuses, type Project } from "./projects";
import type { publish } from "./projects.server";

export default function ProjectEditor({
  projects,
  available,
}: {
  projects: Project[];
  available: boolean;
}) {
  const [slug, select] = useState(projects[0].slug);
  const project = projects.find((p) => p.slug === slug)!;
  return (
    <section className="editor">
      <small>Administration</small>
      <h2>Projects</h2>
      <label>
        Project
        <select value={slug} onChange={(e) => select(e.target.value)}>
          {projects.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.name}
            </option>
          ))}
        </select>
      </label>
      {!available && (
        <p role="alert">
          Connect MongoDB to save changes. Showing catalog defaults.
        </p>
      )}
      <Edit key={slug} project={project} available={available} />
    </section>
  );
}
function Edit({
  project: p,
  available,
}: {
  project: Project;
  available: boolean;
}) {
  const fetcher = useFetcher<typeof publish>();
  const fields = { ...links, coverImage: "Cover image", logo: "Logo" } as const;
  return (
    <fetcher.Form method="post" action="/admin?project">
      <input name="slug" type="hidden" value={p.slug} />
      <label>
        Project status
        <select name="status" defaultValue={p.status}>
          {statuses.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </label>
      <label>
        My role and contributions
        <textarea required name="role" maxLength={600} defaultValue={p.role} />
      </label>
      <label>
        Technology stack (comma separated)
        <input name="stack" defaultValue={p.stack.join(", ")} />
      </label>
      <p>
        Use public HTTPS links and direct image URLs without credentials or
        query parameters. YouTube watch links with a video ID also work. Leave
        blank to hide a link or remove an asset. Changes publish immediately.
      </p>
      <div className="edit-grid">
        {(Object.keys(fields) as (keyof typeof fields)[]).map((k) => (
          <label key={k}>
            {fields[k]} URL
            <input
              type="url"
              name={k}
              placeholder="https://"
              defaultValue={p[k]}
            />
          </label>
        ))}
      </div>
      <label>
        Screenshot URLs (one per line, up to 16)
        <textarea
          rows={5}
          name="screenshots"
          defaultValue={p.screenshots.join("\n")}
        />
      </label>
      {p.category === enterprise && (
        <label className="approval">
          <input type="checkbox" name="approved" required />I confirm Pepkor
          Speciality has approved all content, screenshots and links for public
          release. No internal URLs or private code are included.
        </label>
      )}
      <button disabled={!available || fetcher.state !== "idle"}>
        Publish changes
      </button>
      <p role="status">
        {fetcher.data?.error ||
          (fetcher.data?.saved && fetcher.data.saved + " updated.")}
      </p>
    </fetcher.Form>
  );
}
