import { useState } from "react";
import { Link } from "react-router";
import "./projects.scss";
import {
  ArrowUpRight,
  ArrowRight,
  Bus,
  Package,
  Tractor,
  Sprout,
  Truck,
  Users,
  GitCompare,
  Undo2,
  Smartphone,
  Layers,
  BrainCircuit,
  Bell,
  UserRound,
  MessagesSquare,
  Globe,
  Code2,
} from "lucide-react";
import {
  siShopify,
  siGraphql,
  siPwa,
  siReactrouter,
  siReact,
  siTypescript,
  siSass,
  siSocketdotio,
  siMongodb,
  siNodedotjs,
} from "simple-icons";
import {
  enterprise,
  personal,
  lab,
  filters,
  attribution,
  type Project,
} from "./projects";
import { depth } from "./depth";

const marks: Record<string, typeof Globe> = {
  omyquant: Globe,
  "ym-farm": Sprout,
  "quanter-deliver": Package,
  equate: GitCompare,
  returns: Undo2,
  "pwa-manager": Smartphone,
  "metafield-manager": Layers,
  coach: BrainCircuit,
  notifications: Bell,
  "account-extensions": UserRound,
  "meet-me-now": Code2,
  "live-inbox": MessagesSquare,
};
const icons = [
  siShopify,
  siGraphql,
  siPwa,
  siReactrouter,
  siReact,
  siTypescript,
  { ...siSass, title: "SCSS" },
  siSocketdotio,
  siMongodb,
  siNodedotjs,
];
export function Stack({ project }: { project: Project }) {
  if (!project.stack.length) return <p>Technology details not published.</p>;
  return (
    <div className="stack">
      {project.stack.map((name, i) => {
        const icon = icons.find(
          (ic) => ic.title.toLowerCase() === name.toLowerCase(),
        );
        return (
          <span key={i}>
            {icon && (
              <svg
                width="18"
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d={icon.path} />
              </svg>
            )}
            {name}
          </span>
        );
      })}
    </div>
  );
}
const symbols = Object.keys(marks);
export function Art({ project: p }: { project: Project }) {
  const i = symbols.indexOf(p.slug);
  const Mark = marks[p.slug] || Code2;
  return (
    <div
      className="project-art"
      aria-hidden="true"
      style={
        {
          "--hue": p.slug === "omyquant" ? 165 : (i * 43 + 98) % 360,
        } as React.CSSProperties
      }
    >
      <div className="orbit">
        {p.slug === "omyquant" &&
          [Bus, Package, Tractor, Sprout, Truck, Users].map((Icon, n) => (
            <i
              key={n}
              style={{
                transform:
                  "rotate(" +
                  n * 60 +
                  "deg) translateX(var(--radius)) rotate(" +
                  -n * 60 +
                  "deg)",
              }}
            >
              <Icon size={20} />
            </i>
          ))}
      </div>
      {p.coverImage && (
        <img
          key={p.coverImage}
          className="cover"
          src={p.coverImage}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={(e) => (e.currentTarget.hidden = true)}
        />
      )}
      <div className="project-mark">
        <Mark size={44} />
        {p.logo && (
          <img
            key={p.logo}
            src={p.logo}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={(e) => (e.currentTarget.hidden = true)}
          />
        )}
      </div>
    </div>
  );
}
export function ProjectGrid({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState(filters[0]);
  const [tech, setTech] = useState("");
  const technologies = [...new Set(projects.flatMap((p) => p.stack))].sort();
  const matches = projects.filter(
    (p) =>
      (filter === filters[0] || p.tags.includes(filter)) &&
      (!tech || p.stack.includes(tech)),
  );
  return (
    <section id="projects">
      <h2>
        <span className="index">03 / </span>Projects
      </h2>
      <div className="filter-head">
        <p aria-live="polite">
          {matches.length} of {projects.length} projects
        </p>
        <select
          aria-label="Technology"
          value={tech}
          onChange={(e) => setTech(e.target.value)}
        >
          <option value="">All technologies</option>
          {technologies.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      <div className="filter-list" role="group" aria-label="Project category">
        {filters.map((f) => (
          <button
            key={f}
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>
      {!matches.length && (
        <div>
          <p>No projects match both filters.</p>
          <button
            onClick={() => {
              setFilter(filters[0]);
              setTech("");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
      {[personal, enterprise, lab].map((category) => {
        const group = matches.filter((p) => p.category === category);
        if (!group.length) return null;
        return (
          <div className="collection" key={category}>
            <h3>{category}</h3>
            {category === enterprise && <p>{attribution}</p>}
            <div className="cards" key={filter + tech}>
              {group.map((p) => (
                <article
                  className={
                    "panel project-card " +
                    (p.slug === "omyquant" ? "flagship" : "")
                  }
                  key={p.slug}
                  {...depth}
                >
                  <Art project={p} />
                  <div className="pad">
                    <small>
                      {p.slug === "omyquant"
                        ? "Flagship venture"
                        : category === enterprise
                          ? "Pepkor Speciality · Internal"
                          : category === personal
                            ? "Hackathon project"
                            : "Portfolio build"}
                    </small>
                    <h4>
                      <Link to={"/projects/" + p.slug}>
                        {p.name}
                        <ArrowUpRight />
                      </Link>
                    </h4>
                    <p>{p.description}</p>
                    {p.status !== "Not specified" && <small>{p.status}</small>}
                    <details>
                      <summary>
                        Field notes <ArrowRight size={17} />
                      </summary>
                      <p>{p.solution}</p>
                      <Stack project={p} />
                    </details>
                    <Link
                      className="case-link"
                      aria-label={"View project: " + p.name}
                      to={"/projects/" + p.slug}
                    >
                      View project <ArrowRight size={16} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
}
