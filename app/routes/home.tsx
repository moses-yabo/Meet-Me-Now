import { data } from "react-router";
import { useState, useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import { depth } from "../depth";
import { catalog } from "../projects.server";
import { ProjectGrid } from "../ProjectGrid";
import {
  ArrowDownToLine,
  Braces,
  Blocks,
  ChevronRight,
  Gamepad2,
  ArrowDown,
  Trophy,
  Check,
  Bug,
  Layers,
  Radio,
  Terminal,
  Star,
  ArrowUp,
  Menu,
  X,
} from "lucide-react";
import {
  siReact,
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
import { identity, sessions, history, send, enabled } from "../services.server";
import Chat from "../Chat";
import type { Route } from "./+types/home";
export const meta = () => [
  { title: "Lindile · Full-stack developer" },
  {
    name: "description",
    content:
      "Meet Lindile, explore full-stack projects and skills, and try the coding challenges.",
  },
];
export async function loader({ request }: Route.LoaderArgs) {
  const { session, id } = await identity(request.headers.get("Cookie"));
  const visitor = id || randomUUID();
  session.set("id", visitor);
  const [messages, { projects }] = await Promise.all([
    enabled ? history(visitor).catch(() => null) : null,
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

import Skyline from "../Skyline";
import { BehindCode, Shot } from "../Moments";
const links = [
  "About",
  "Skills",
  "Projects",
  "Moments",
  "Achievements",
  "Debug",
  "Contact",
];
const quests = [
  ["about", "Curious mind", "Run whoami in the terminal", Terminal],
  ["skills", "Stack master", "Solve the tool challenge", Layers],
  ["projects", "Code explorer", "Explore any three projects", Radio],
  ["debug", "Bug hunter", "Fix the XP counter", Bug],
] as const;
const skills = [
  [siReact, "Components and state"],
  [siTypescript, "Typed application logic"],
  [{ ...siSass, title: "SCSS" }, "Responsive layouts and themes"],
  [siReactrouter, "Server rendering and forms"],
  [siNodedotjs, "HTTP services"],
  [siSocketdotio, "Live events"],
  [siMongodb, "Document storage"],
  [siVitest, "Automated tests"],
  [{ ...siShopify, title: "Shopify Plus" }, "Enterprise storefronts"],
  [
    { title: "Liquid", graphic: <Braces size={34} color="#68c6ff" /> },
    "Shopify theme templates",
  ],
  [
    { title: "Custom Apps", graphic: <Blocks size={34} color="#99d66c" /> },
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
  [{ ...siExpress, hex: "ffffff" }, "Node.js routing and middleware"],
] as const;
const ranks = ["Rookie", "Scout", "Explorer", "Specialist", "Legend"];
const saveKey = "lindile-quests-v1";
function ChallengeCube({ step }: { step: number }) {
  return (
    <div className="cubeSpace" aria-hidden="true">
      <div
        className="cube"
        style={{
          transform: "rotateX(-18deg) rotateY(" + (-28 - step * 90) + "deg)",
        }}
      >
        {[
          1,
          2,
          3,
          <Trophy key="win" />,
          <Gamepad2 key="top" />,
          <Terminal key="base" />,
        ].map((face, i) => (
          <span
            key={i}
            style={{
              transform:
                (i < 4
                  ? "rotateY(" + i * 90 + "deg)"
                  : "rotateX(" + (i === 4 ? 90 : -90) + "deg)") +
                " translateZ(21px)",
            }}
          >
            {face}
          </span>
        ))}
      </div>
    </div>
  );
}
export default function Home({ loaderData }: Route.ComponentProps) {
  const reduced = useReducedMotion();
  const [completed, setCompleted] = useState<number[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [menu, setMenu] = useState(false);

  const [hint, setHint] = useState(false);
  const [step, setStep] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [toast, setToast] = useState("");
  const level = completed.length;
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(saveKey) || "[]");
      if (Array.isArray(saved))
        setCompleted(quests.map((_, i) => i).filter((i) => saved.includes(i)));
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded)
      try {
        localStorage.setItem(saveKey, JSON.stringify(completed));
      } catch {}
  }, [completed, loaded]);
  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(timeout);
  }, [toast]);
  function earn(i: number) {
    if (completed.includes(i)) return;
    setCompleted((old) => Array.from(new Set([...old, i])));
    setToast(quests[i][1] + " +25 XP");
  }
  function challenge(title: string) {
    if (
      title !== [siSocketdotio.title, siMongodb.title, siVitest.title][step]
    ) {
      setFeedback("Try again. Read the hint under each tool.");
      return;
    }
    setFeedback("");
    if (step === 2) earn(1);
    setStep(step + 1);
  }
  return (
    <main className="game" id="top">
      <nav>
        <div className="wrap bar">
          <a href="#top" className="brand">
            <img src="/lindile.svg" width="36" height="36" alt="" />
            Lindile<span>.dev</span>
          </a>
          <div className={"links " + (menu ? "show" : "")}>
            {links.map((label) => (
              <a
                key={label}
                onClick={() => setMenu(false)}
                href={"#" + label.toLowerCase()}
              >
                {label}
              </a>
            ))}
          </div>
          <a href="#achievements" className="xp" aria-live="polite">
            <Trophy size={17} /> LVL {level + 1}
            <i>
              <b style={{ width: level * 25 + "%" }} />
            </i>
            {level * 25} XP
          </a>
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
      <div className="hero" {...depth}>
        <Skyline />
        <div className="wrap intro">
          <div className="player">
            <Shot i={0} styleName="avatar" />
            <small>
              <span className="dot" /> Player 01 / Lindile
            </small>
          </div>
          <h1>
            Hey, I’m
            <br />
            <em>Lindile.</em>
          </h1>
          <h3>Full-stack developer</h3>
          <p>
            I build interactive web apps with TypeScript, React and Node.js. Try
            the quests as you explore.
          </p>
          <div className="actions">
            <a className="cta" href="#about">
              <Gamepad2 /> Start exploring
            </a>
            <a className="ghost" href="#projects">
              View projects <ArrowDown size={17} />
            </a>
          </div>
        </div>
      </div>
      <div className="wrap journey">
        <a href="#achievements">
          <Star /> Quest log <span>{level}/4</span>
        </a>
        {quests.map(([id, name, , Icon], i) => (
          <a
            key={id}
            href={"#" + id}
            className={completed.includes(i) ? "done" : ""}
          >
            {completed.includes(i) ? <Check /> : <Icon />}
            {name}
          </a>
        ))}
      </div>
      <div className="wrap">
        <section id="about" className="split">
          <div className="prints">
            <Shot i={1} />
            <Shot i={2} />
          </div>
          <div>
            <small>01 / Character profile</small>
            <h2>About me</h2>
            <p>
              I’m Lindile, a full-stack developer who likes working on both
              sides of the screen. I enjoy figuring out how a message gets from
              one browser to another just as much as deciding how it should
              appear when it arrives.
            </p>
            <p>
              I built this portfolio so you can try my work as you read about
              it. Run a terminal command, solve a challenge or send me a message
              through the live inbox.
            </p>
            {loaderData.cv && (
              <a href="/cv" className="ghost" download>
                Download CV <ArrowDownToLine />
              </a>
            )}
            <div className="panel term">
              <header>
                <i /> profile.sh <Terminal />
              </header>
              <div>
                <code>$ boot portfolio</code>
                <div className="type">Loading player profile…</div>
                <button onClick={() => earn(0)}>
                  $ whoami <span>▮</span>
                </button>
                {completed.includes(0) ? (
                  <p>
                    → Lindile
                    <br />→ Full-stack developer
                    <br />→ Curious mind unlocked ✓
                  </p>
                ) : (
                  <p>Run the command above for 25 XP.</p>
                )}
              </div>
            </div>
          </div>
        </section>
        <section id="skills">
          <small>02 / Toolbox</small>
          <h2>Skills</h2>
          <div className="challenge">
            <ChallengeCube step={completed.includes(1) ? 3 : step} />
            <div>
              <b>
                {completed.includes(1)
                  ? "Stack master unlocked"
                  : "Challenge " + (step + 1) + "/3"}
              </b>
              <p aria-live="polite">
                {completed.includes(1)
                  ? "You matched all three tools."
                  : [
                      "Choose a tool to deliver live chat events.",
                      "Which tool stores the conversation?",
                      "Which tool runs this portfolio’s unit tests?",
                    ][step]}{" "}
                {feedback}
              </p>
            </div>
            <span>+25 XP</span>
          </div>
          <div className="skills">
            {skills.map(([icon, hint]) => (
              <button
                key={icon.title}
                disabled={completed.includes(1)}
                onClick={() => challenge(icon.title)}
              >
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
              </button>
            ))}
          </div>
        </section>
        <ProjectGrid
          projects={loaderData.projects}
          earned={completed.includes(2)}
          unlock={() => earn(2)}
        />
        <BehindCode chatAvailable={loaderData.messages !== null} />
        <section id="achievements">
          <small>04 / Milestones</small>
          <h2>Achievements</h2>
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
            <div className="panel pad">
              <small>Your quest log · {level * 25}/100 XP</small>
              <h3>
                <Trophy /> {ranks[level]} · Level {level + 1}
              </h3>
              {quests.map(([id, name, hint, Icon], i) => (
                <a
                  className={"quest " + (completed.includes(i) ? "done" : "")}
                  key={id}
                  href={"#" + id}
                >
                  <Icon />
                  <div>
                    {name}
                    <p>{hint}</p>
                  </div>
                  {completed.includes(i) ? <Check /> : <ChevronRight />}
                </a>
              ))}
              {level === 4 && (
                <div className="prize">
                  ★ Legend unlocked · All four badges earned
                </div>
              )}
            </div>
          </div>
        </section>
        <section id="debug" className="split">
          <div>
            <small>05 / Debug challenge</small>
            <h2>Find the bug</h2>
            <p>
              Each quest earns 25 XP. The counter starts at 50, but after
              another quest it shows 5025. Pick the line that makes it show 75.
            </p>
          </div>
          <div className="panel pad">
            <code>let xp = 50;</code>
            <pre className="debug-code">xp += "25";</pre>
            {completed.includes(3) ? (
              <p role="status">
                Bug hunter unlocked. Adding the number 25 gives 75. The quoted
                version joins two pieces of text.
              </p>
            ) : (
              <div className="debug-choices">
                <button onClick={() => setHint(true)}>xp = "25";</button>
                <button onClick={() => earn(3)}>xp += 25;</button>
                {hint && (
                  <p role="status">
                    That replaces the previous score. Add a number to keep the
                    points you earned.
                  </p>
                )}
              </div>
            )}
          </div>
        </section>
        <section id="contact" className="split">
          <div>
            <small>06 / Multiplayer</small>
            <h2>Let’s talk.</h2>
            <p>
              Have a project in mind or a question about how I built this site?
              Leave me a message.
            </p>
          </div>
          <div className="panel pad">
            <h3>Live chat</h3>
            <Chat messages={loaderData.messages} />
          </div>
        </section>

        <footer>
          Lindile.dev{" "}
          <a href="#top">
            Back to top <ArrowUp />
          </a>
        </footer>
      </div>
      <div role="status">
        {toast && (
          <motion.div
            initial={reduced ? false : { y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="toast"
          >
            <Trophy />
            {toast}
          </motion.div>
        )}
      </div>
    </main>
  );
}
