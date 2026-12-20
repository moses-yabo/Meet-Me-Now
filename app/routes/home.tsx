import { data } from "react-router";
import { useState } from "react";
import { catalog } from "../projects.server";
import { ProjectGrid } from "../ProjectGrid";
import {
  ArrowUpRight,
  CodeXml,
  MessagesSquare,
  Pause,
  Play,
  ArrowDownToLine,
  Braces,
  Blocks,
  ArrowLeftRight,
  ArrowDown,
  Check,
  ArrowUp,
  Menu,
  X,
} from "lucide-react";
import {
  siReact,
  siGraphql,
  siTypescript,
  siMongodb,
  siSass,
  siNodedotjs,
  siSocketdotio,
  siReactrouter,
  siVitest,
  siShopify,
  siJest,
  siExpress,
} from "simple-icons";
import playwrightLogo from "../playwright-logo.svg";
import { randomUUID } from "node:crypto";
import { access } from "node:fs/promises";
import { identity, sessions, loadChat, send } from "../services.server";
import Chat from "../Chat";
import type { Route } from "./+types/home";
export const meta = () => [
  { title: "Lindile Moses Yabo · Full-stack developer" },
  {
    name: "description",
    content:
      "Explore Lindile Moses Yabo’s full-stack projects, technical skills and teamwork.",
  },
];
export async function loader({ request }: Route.LoaderArgs) {
  const { session, id } = await identity(request.headers.get("Cookie"));
  const visitor = id || randomUUID();
  session.set("id", visitor);
  const [messages, { projects }] = await Promise.all([
    loadChat(visitor),
    catalog(),
  ]);
  const cv = await access(process.env.CV_PATH || "cv.pdf").then(
    () => true,
    () => false,
  );
  return data(
    { messages, cv, projects },
    {
      headers: id
        ? {}
        : { "Set-Cookie": await sessions.commitSession(session) },
    },
  );
}
export function action({ request }: Route.ActionArgs) {
  return send(request);
}

import { depth } from "../depth";
import { BehindCode, Shot } from "../Moments";
const links = [
  "About",
  "Skills",
  "Projects",
  "Achievements",
  "Moments",
  "Contact",
];
const skills = [
  [siReact, "Components and state"],
  [siTypescript, "Typed application logic"],
  [{ ...siSass, title: "SCSS" }, "Responsive layouts and themes"],
  [siReactrouter, "Server rendering and forms"],
  [siNodedotjs, "HTTP services"],
  [siGraphql, "Queries and mutations"],
  [
    {
      title: "REST APIs",
      graphic: <ArrowLeftRight size={34} color="var(--accent)" />,
    },
    "Endpoint design and integration",
  ],
  [{ ...siSocketdotio, hex: "eef5f6" }, "Live events"],
  [siMongodb, "Document storage"],
  [siVitest, "Automated tests"],
  [{ ...siShopify, title: "Shopify Plus" }, "Enterprise storefronts"],
  [
    { title: "Liquid", graphic: <Braces size={34} color="var(--accent)" /> },
    "Shopify theme templates",
  ],
  [
    { title: "Custom Apps", graphic: <Blocks size={34} color="#97d96e" /> },
    "Shopify integrations and workflows",
  ],
  [siJest, "JavaScript unit testing"],
  [
    {
      title: "Playwright",
      graphic: <img src={playwrightLogo} width={34} height={34} alt="" />,
    },
    "End-to-end browser tests",
  ],
  [{ ...siExpress, hex: "eef5f6" }, "Node.js routing and middleware"],
] as const;

const technologies = [
  siReact,
  siTypescript,
  siShopify,
  siNodedotjs,
  siGraphql,
  siMongodb,
  siSocketdotio,
  siSass,
  siVitest,
  siExpress,
];
function TechStrip() {
  const [paused, pause] = useState(false);
  return (
    <div className="tech-strip" data-paused={paused}>
      <div className="tech-window" aria-hidden="true">
        {[0, 1].map((copy) => (
          <div className="tech-track" key={copy}>
            {technologies.map((icon) => (
              <div key={icon.title}>
                <svg width="25" viewBox="0 0 24 24" fill="currentColor">
                  <path d={icon.path} />
                </svg>
                {icon.title}
              </div>
            ))}
          </div>
        ))}
      </div>
      <button
        aria-label={paused ? "Play technology strip" : "Pause technology strip"}
        onClick={() => pause(!paused)}
      >
        {paused ? <Play size={15} /> : <Pause size={15} />}
      </button>
    </div>
  );
}
export default function Home({ loaderData }: Route.ComponentProps) {
  const [menu, setMenu] = useState(false);
  return (
    <main className="portfolio" id="top">
      <nav>
        <div className="wrap bar">
          <a href="#top" className="brand">
            <CodeXml aria-hidden="true" size={27} />
            Lindile Moses <span>Yabo</span>
          </a>
          <div className={"links " + (menu ? "show" : "")}>
            {links.map((label) => (
              <a
                key={label}
                onClick={() => setMenu(false)}
                href={"#" + label.toLowerCase()}
              >
                {label}
                {label === "Contact" && <ArrowUpRight size={17} />}
              </a>
            ))}
          </div>
          <button
            className="toggle"
            aria-label="Menu"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </nav>
      <div className="hero">
        <BehindCode>
          <div className="hero-copy">
            <small>Full-stack web developer</small>
            <h1>
              Lindile <span>Moses Yabo.</span>
            </h1>
            <p>
              I build Shopify storefronts, custom apps and real-time web
              experiences with React, TypeScript and Node.js.
            </p>
            <div className="actions">
              <a className="cta" href="#projects">
                View projects <ArrowDown size={17} />
              </a>
              <a href="#contact">
                Get in touch <ArrowUpRight size={17} />
              </a>
            </div>
          </div>
        </BehindCode>
      </div>
      <TechStrip />
      <div className="wrap">
        <section id="about" className="split">
          <div className="prints">
            <Shot i={1} />
            <Shot i={2} />
          </div>
          <div>
            <h2>
              <span className="index">01 / </span>About me
            </h2>
            <p>
              I’m Lindile Moses Yabo, a full-stack developer who likes working
              on both sides of the screen. I enjoy figuring out how a message
              gets from one browser to another just as much as deciding how it
              should appear when it arrives.
            </p>
            {loaderData.cv && (
              <a href="/cv" className="ghost" download>
                Download CV <ArrowDownToLine />
              </a>
            )}
          </div>
        </section>
        <section id="skills">
          <h2>
            <span className="index">02 / </span>Skills
          </h2>
          <ul className="skills">
            {skills.map(([icon, hint]) => (
              <li key={icon.title}>
                {" "}
                {"graphic" in icon ? (
                  icon.graphic
                ) : (
                  <svg width="34" viewBox="0 0 24 24" fill={"#" + icon.hex}>
                    <path d={icon.path} />
                  </svg>
                )}
                <div>
                  {icon.title}
                  <p>{hint}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
        <ProjectGrid projects={loaderData.projects} />
        <section id="achievements">
          <h2>
            <span className="index">04 / </span>Achievements
          </h2>
          <div className="split">
            <div className="milestones">
              <div className="delivery">
                <Shot i={8} />
                <Shot i={9} />
              </div>
              <h3>What I’ve built</h3>
              {[
                "Brought two hackathon initiatives, YM Farm and Quanter Deliver, together in OMYQUANT",
                "Built the portfolio as a single Node.js service",
                "Connected live chat to signed browser sessions",
                "Tested the admin sign-in and sign-out flow in Chrome",
              ].map((text) => (
                <p key={text}>
                  <Check />
                  {text}
                </p>
              ))}
            </div>
          </div>{" "}
        </section>
        <section id="moments" aria-labelledby="offscreen-title">
          <h2 id="offscreen-title">
            <span className="index">05 / </span>Out of office
          </h2>
          <div className="postcards">
            {[11, 13, 12].map((i) => (
              <div key={i} {...depth}>
                <Shot i={i} />
              </div>
            ))}
          </div>
        </section>
        <section id="contact" className="split">
          <div>
            <h2>
              <span className="index">06 / </span>Let’s talk.
            </h2>
            <p>
              Tell me about your project or ask how I built something here. Add
              your email if you'd like a reply in your inbox.
            </p>
          </div>
          <div className="panel pad">
            <h3>
              <MessagesSquare size={23} />
              Live chat
            </h3>
            <Chat messages={loaderData.messages} />
          </div>
        </section>

        <footer>
          Lindile Moses Yabo{" "}
          <a href="#top">
            Back to top <ArrowUp />
          </a>
        </footer>
      </div>
    </main>
  );
}
