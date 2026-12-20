import { useState, useRef, useEffect } from "react";
import { Pause, Play } from "lucide-react";

const files = import.meta.glob<string>(
  ["./portraits/*.{jpeg,png}", "!./portraits/summit.jpeg"],
  {
    eager: true,
    import: "default",
    query: "?url",
  },
);
const album = [
  [
    "lindile",
    "Lindile Moses Yabo",
    "Lindile Moses Yabo walking outdoors in a cap with headphones around his neck",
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
  [
    "whiteboard",
    "At the whiteboard",
    "Sketching a web interface on a whiteboard with red headphones around my neck",
  ],
  [
    "terrace",
    "The team outdoors",
    "Colleagues posing together on a sunny terrace",
  ],
  [
    "trail",
    "A break on the trail",
    "Hikers resting among boulders beside a mountain path",
  ],
  [
    "hike",
    "The hiking crew",
    "A group of hikers posing together on a coastal trail",
  ],
].map(([name, title, alt]) => ({
  src: files[
    "./portraits/" +
      name +
      (name === "trail" || name === "hike" ? ".png" : ".jpeg")
  ],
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
const slides = [5, 4, 10, 6, 3, 7].map((i) => album[i]);
export function BehindCode({ children }: { children: React.ReactNode }) {
  const [active, setActive] = useState(0);

  const [paused, setPaused] = useState(false);
  const [touching, setTouching] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  const playing = !paused && !reduced && !touching;
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(
      () => setActive((i) => (i + 1) % slides.length),
      5000,
    );
    return () => window.clearTimeout(timer);
  }, [playing, active]);
  const touch = useRef<{ x: number; y: number } | null>(null);
  function move(step: number) {
    setActive((i) => (i + step + slides.length) % slides.length);
  }
  return (
    <div
      data-playing={playing}
      className="reel"
      onFocus={(e) => {
        if (e.target.matches(":focus-visible")) setPaused(true);
      }}
      role="region"
      aria-roledescription="carousel"
      aria-label="Behind the code"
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
          setTouching(true);
          const t = e.touches[0];
          touch.current =
            e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
        }}
        onTouchCancel={() => {
          setTouching(false);
          touch.current = null;
        }}
        onTouchEnd={(e) => {
          const start = touch.current;
          setTouching(false);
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
                loading={offset === 0 ? "eager" : "lazy"}
                draggable={false}
                decoding="async"
              />
              <figcaption>{title}</figcaption>
            </figure>
          );
        })}
        <div aria-hidden="true" className="glyphs">
          {[
            "</>",
            "=>",
            "{ }",
            "&&",
            "git",
            "[ ]",
            "0x",
            "( )",
            "++",
            "~/",
            "npm",
            "::",
            "//",
            "fn",
            "$",
            "< >",
          ].map((value, i) => (
            <i
              key={value}
              style={{
                left: ((i * 37 + 3) % 96) + "%",
                top: ((i * 19 + 5) % 90) + "%",
                animationDelay: -i * 1.3 + "s",
              }}
            >
              {value}
            </i>
          ))}
        </div>
        {children}
      </div>
      <div className="reel-footer">
        <div className="reel-nav">
          <small aria-live={playing ? "off" : "polite"} aria-atomic="true">
            0{active + 1} / 0{slides.length}
            <span className="slide-title"> {slides[active].title}</span>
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
        {!reduced && (
          <button
            className="playback"
            aria-label={paused ? "Play slideshow" : "Pause slideshow"}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? <Play size={18} /> : <Pause size={18} />}
          </button>
        )}
      </div>
    </div>
  );
}
