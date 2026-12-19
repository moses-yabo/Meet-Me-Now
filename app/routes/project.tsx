import { Link } from "react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, Check, ChevronRight } from "lucide-react";
import { Art, Stack, visits } from "../ProjectGrid";
import { catalog } from "../projects.server";
import { enterprise, links, attribution } from "../projects";
import type { Route } from "./+types/project";

export async function loader({ params }: Route.LoaderArgs) {
  const { projects } = await catalog();
  const project = projects.find((p) => p.slug === params.slug);
  if (!project) throw new Response("Project not found", { status: 404 });
  return {
    project,
    related: project.related
      .map((slug) => projects.find((p) => p.slug === slug)!)
      .filter(Boolean),
  };
}
export const meta = ({ data }: Route.MetaArgs) =>
  data
    ? [
        {
          title: data.project.name + " · " + data.project.title + " | Lindile",
        },
        { name: "description", content: data.project.description },
        { property: "og:title", content: data.project.name + " | Lindile" },
        { property: "og:description", content: data.project.description },
        ...(data.project.coverImage
          ? [{ property: "og:image", content: data.project.coverImage }]
          : []),
      ]
    : [{ title: "Project not found | Lindile" }];

function Gallery({ images, name }: { images: string[]; name: string }) {
  const [selected, setSelected] = useState(0);
  return (
    <section>
      <h2>Screenshots</h2>
      <img
        key={images[selected]}
        className="screen"
        src={images[selected]}
        referrerPolicy="no-referrer"
        alt={name + " screenshot " + (selected + 1) + " of " + images.length}
      />
      {images.length > 1 && (
        <div className="filter-list">
          {images.map((src, i) => (
            <button
              key={i}
              aria-label={"Screenshot " + (i + 1)}
              aria-pressed={selected === i}
              onClick={() => setSelected(i)}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
export default function ProjectPage({
  loaderData: { project: p, related },
}: Route.ComponentProps) {
  const [count, setCount] = useState(0);
  useEffect(() => setCount(visits(p.slug).length), [p.slug]);
  return (
    <main className="case">
      <div className="filter-head">
        <Link to="/#projects">
          <ArrowLeft />
          All projects
        </Link>
        <small>
          {count >= 3 ? "★ Code explorer" : count + " / 3 explored"}
        </small>
      </div>
      <section className="case-head">
        <div>
          <small>{p.category}</small>
          <h1>{p.name}</h1>
          <h3>{p.title}</h3>
          <p>{p.description}</p>
          {p.category === enterprise && <p className="credit">{attribution}</p>}
          <small>Status · {p.status}</small>
          <div className="actions">
            {(Object.keys(links) as (keyof typeof links)[]).map(
              (k) =>
                p[k] && (
                  <a
                    key={k}
                    href={p[k]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ghost"
                  >
                    {links[k]} <ArrowUpRight size={17} />
                  </a>
                ),
            )}
          </div>
        </div>
        <Art key={p.slug} project={p} />
      </section>
      <section className="case-body">
        <div>
          <small>01 / The challenge</small>
          <h3>Business problem</h3>
          <p>{p.problem}</p>
          <h3>Engineering solution</h3>
          <p>{p.solution}</p>
          <h3>My role and contributions</h3>
          <p>{p.role}</p>
          <h3>Technology stack</h3>
          <Stack project={p} />
        </div>
        <div className="panel pad">
          <small>02 / Key features</small>
          <ul>
            {p.features.map((f) => (
              <li key={f}>
                <Check size={18} />
                {f}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <details className="architecture" key={p.slug}>
        <summary>
          Architecture overview <ChevronRight />
        </summary>
        <p>High-level flow</p>
        <ol>
          {p.flow.map((item, i) => (
            <li key={item}>
              <small>0{i + 1}</small>
              {item}
            </li>
          ))}
        </ol>
      </details>
      {!!p.screenshots.length && (
        <Gallery key={p.slug} name={p.name} images={p.screenshots} />
      )}
      <section>
        <small>
          {p.slug === "omyquant"
            ? "Origins / Hackathon initiatives"
            : "Explore further"}
        </small>
        <h2>Related projects</h2>
        <div className="case-body">
          {related.map((r) => (
            <Link className="panel pad" key={r.slug} to={"/projects/" + r.slug}>
              <div>
                <h3>
                  {r.name} <ArrowUpRight />
                </h3>
                <p>{r.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
