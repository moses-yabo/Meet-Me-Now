import { useState, useRef } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";

const files = import.meta.glob<string>("./portraits/*.jpeg", {
  eager: true,
  import: "default",
  query: "?url",
});
const album = [
  [
    "lindile",
    "Player 01",
    "Lindile walking outdoors in a cap with headphones around his neck",
  ],
  ["focus", "Headphones on", "Working at a laptop beside a bright window"],
  [
    "workspace",
    "At my desk",
    "Code and a website preview below a board of handwritten notes",
  ],
  [
    "hackathon",
    "EPF hackathon",
    "A team planning around a table in front of whiteboards",
  ],
  ["review", "A second opinion", "Three teammates reviewing the same screen"],
  [
    "workshop",
    "Around the table",
    "Developers working together in front of a colourful mural",
  ],
  ["sprint", "In the editor", "Teammates coding at a shared desk"],
  [
    "guild",
    "Guild presentation",
    "A laptop with code open during a group session",
  ],
  ["team", "Delivery day", "The team gathered in front of a green banner"],
  ["team-take-two", "The team", "Another group portrait on delivery day"],
].map(([name, title, alt]) => ({
  src: files["./portraits/" + name + ".jpeg"],
  name,
  title,
  alt,
}));
export function Shot({ i, styleName = "" }: { i: number; styleName?: string }) {
  const { src, title, alt } = album[i];
  return (
    <figure className={"shot " + styleName}>
      <img
        draggable={false}
        src={src}
        alt={alt}
        loading={styleName === "avatar" ? "eager" : "lazy"}
        decoding="async"
      />
      <figcaption>{title}</figcaption>
    </figure>
  );
}
const slides = [3, 5, 7, 4, 6].map((i) => album[i]);
export function BehindCode({ chatAvailable }: { chatAvailable: boolean }) {
  const [active, setActive] = useState(2);
  const touch = useRef<{ x: number; y: number } | null>(null);
  function move(step: number) {
    setActive((i) => (i + step + slides.length) % slides.length);
  }
  return (
    <section id="moments" aria-labelledby="moments-title">
      <small>Multiplayer / Team sessions</small>
      <h2 id="moments-title">Behind the code</h2>
      <p>
        Some days start with a whiteboard full of ideas. Others end with three
        of us leaning over one screen, trying to spot the same bug.
      </p>
      <div
        className="reel"
        role="region"
        aria-roledescription="carousel"
        aria-label="Team sessions"
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            move(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        <div
          className="stage"
          onTouchStart={(e) => {
            const t = e.touches[0];
            touch.current =
              e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
          }}
          onTouchCancel={() => {
            touch.current = null;
          }}
          onTouchEnd={(e) => {
            const start = touch.current;
            touch.current = null;
            if (!start) return;
            const end = e.changedTouches[0],
              dx = end.clientX - start.x;
            if (
              Math.abs(dx) > 45 &&
              Math.abs(dx) > Math.abs(end.clientY - start.y)
            )
              move(dx < 0 ? 1 : -1);
          }}
        >
          {slides.map(({ src, title, alt, name }, index) => {
            const offset =
              ((index - active + slides.length + 2) % slides.length) - 2;
            return (
              <figure
                className={"shot " + name}
                key={name}
                data-offset={offset}
                aria-hidden={offset !== 0}
              >
                <img
                  src={src}
                  alt={alt}
                  loading="lazy"
                  draggable={false}
                  decoding="async"
                />
                <figcaption>{title}</figcaption>
              </figure>
            );
          })}
          <button
            className="prev"
            aria-label="Previous moment"
            onClick={() => move(-1)}
          >
            <ChevronLeft />
          </button>
          <button
            className="next"
            aria-label="Next moment"
            onClick={() => move(1)}
          >
            <ChevronRight />
          </button>
        </div>
        <div className="reel-footer">
          <div className="reel-nav">
            <small aria-live="polite" aria-atomic="true">
              0{active + 1} / 0{slides.length}
              <span className="sr-title"> {slides[active].title}</span>
            </small>
            {slides.map(({ name, title }, i) => (
              <button
                key={name}
                aria-label={"Show " + title}
                aria-pressed={active === i}
                onClick={() => setActive(i)}
              />
            ))}
          </div>
          <a className="cta" href={chatAvailable ? "#contact" : "#projects"}>
            {chatAvailable ? "Start a conversation" : "Explore my projects"}{" "}
            <ArrowUpRight size={19} />
          </a>
        </div>
      </div>
    </section>
  );
}
