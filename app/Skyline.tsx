// A fixed pixel grid keeps the skyline identical during SSR and hydration.
export default function Skyline() {
  let seed = 57;
  function rand(n: number) {
    seed = (seed * 16807) % 2147483647;
    return Math.floor((seed / 2147483647) * n);
  }
  function city(base: number, color: string, lit: string) {
    const blocks = [];
    for (let x = 0; x < 300;) {
      const w = 6 + rand(14),
        y = base - rand(36);
      blocks.push(
        <g key={x} fill={color}>
          <rect x={x} y={y} width={w} height={175 - y} />
          <rect x={x + 2} y={y - 3} width={w - 5} height={4} />
          <rect x={x} y={y} width={w} height={1} fill={lit} />
          {rand(3) === 0 && (
            <>
              <rect x={x + 3} y={y - 14} width="1" height="13" />
              <rect x={x + 3} y={y - 15} width="1" height="1" fill="#ffd080" />
            </>
          )}
          {Array.from({ length: Math.floor(w / 3) * 12 }, (_, i) =>
            rand(4) === 0 ? (
              <rect
                key={i}
                x={x + 1 + (i % Math.floor(w / 3)) * 3}
                y={y + 3 + Math.floor(i / Math.floor(w / 3)) * 3}
                width="2"
                height="1"
                fill={rand(4) ? lit : "#ffd58d"}
              />
            ) : null,
          )}
        </g>,
      );
      x += w;
    }
    return blocks;
  }
  const sprite = [
    "        kkkkkkkk",
    "      kkooooooppkk",
    "     koppppppppvvvk",
    "    koppvvvvvvvvvvbk",
    "   kopvvvvvbbbbbbbbk",
    "   kpvvvbbbbbbbbbbbk",
    "   kocccbbbbbbbbbcbk",
    "   kocvccbbbbbbbccbk",
    "    kccckbbbbbbbcck",
    "    kpppkbbbbbbbbk",
    "     kooooppppppk",
    "    kopppvvvvvvvvk",
    "   kopvvvbbbbbbbbvk",
    "  kppvvbbbbbbbbbbbk",
    "  kpvbbbbbccccbbbbbk",
    "  kpvbbbbccbbccbbbbk",
    "  kpvbbbbbccccbbbbbk",
    "  kpvbbbbbbbbbbbbbbk",
    " kppvbbbbbbbbbbbbbbvk",
    " kopvbbbbbbbbbbbbbbbk",
    "kppvvbbbbbbbbbbbbbbbk",
    "kkkkkkkkkkkkkkkkkkkkkk",
  ];
  const palette: Record<string, string> = {
    k: "#030c20",
    o: "#ffe59a",
    p: "#ff9e37",
    v: "#386bb7",
    b: "#12284f",
    c: "#79e5ff",
  };
  return (
    <svg
      className="sky"
      viewBox="0 0 300 175"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="dusk" x2="0" y2="1">
          <stop stopColor="#07152f" />
          <stop offset=".32" stopColor="#164d9b" />
          <stop offset=".57" stopColor="#609efd" />
          <stop offset=".75" stopColor="#ffb25d" />
        </linearGradient>
        <linearGradient id="sun" x2="0" y2="1">
          <stop stopColor="#fff4bc" />
          <stop offset="1" stopColor="#ff941a" />
        </linearGradient>
        <clipPath id="disk">
          <circle cx="201" cy="79" r="35" />
        </clipPath>
      </defs>
      <rect width="300" height="175" fill="url(#dusk)" />
      {Array.from({ length: 100 }, (_, i) => (
        <rect
          key={i}
          x={rand(300)}
          y={rand(68)}
          width=".5"
          height=".5"
          fill="#fff"
          opacity={0.3 + rand(7) / 10}
        />
      ))}
      {[
        [145, 45],
        [247, 32],
        [197, 18],
        [280, 64],
        [105, 23],
      ].map(([x, y]) => (
        <path
          key={x}
          className="spark"
          style={{ animationDelay: -x / 17 + "s" }}
          fill="#ffe8c8"
          transform={"translate(" + x + " " + y + ")"}
          d="M0 -2h1v2h2v1h-2v2h-1v-2h-2v-1h2Z"
        />
      ))}
      <path className="meteor" d="M150 29l27 -12 -25 13z" fill="#c1ebff" />
      <g clipPath="url(#disk)" fill="url(#sun)">
        <circle cx="201" cy="79" r="35" />
        {[75, 81, 88, 96, 105].map((y, i) => (
          <rect
            key={y}
            x="165"
            width="72"
            y={y}
            height={1 + i * 0.65}
            fill="#f39043"
          />
        ))}
      </g>
      {Array.from({ length: 32 }, (_, i) => (
        <rect
          key={i}
          x={rand(300)}
          y={48 + rand(55)}
          width={7 + rand(36)}
          height={1 + rand(2)}
          fill="#ffc687"
          opacity=".28"
        />
      ))}
      <g className="far">{city(125, "#315c9e", "#84c5ff")}</g>
      <g className="middle">{city(139, "#193c72", "#418af3")}</g>
      <g className="near">{city(158, "#0b2149", "#295a9b")}</g>
      <path
        fill="#070f20"
        d="M205 150h95v25h-95zM214 146h86v5h-86zM0 166h300v10H0z"
      />
      <path stroke="#ffc56b" d="M214 146h86M205 150h9" />
      <g transform="translate(230 102) scale(2)">
        {sprite.map((row, y) =>
          [...row].map((pixel, x) =>
            pixel === " " ? null : (
              <rect
                key={x}
                x={x}
                y={y}
                width="1"
                height="1"
                fill={palette[pixel]}
              />
            ),
          ),
        )}
      </g>
      <path
        fill="#040c1f"
        d="M274 146v-12l-1-2v-7l4 4h3l4-4v8l-2 2 3 6h4v-3h2v5h-6v3z"
      />
    </svg>
  );
}
