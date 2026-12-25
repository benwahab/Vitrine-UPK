type Dot = { cx: number; cy: number; r: number; opacity: number };

const SIZE = 600;
const RADIUS = 232;

/**
 * Sphère de points calculée une fois pour toutes (spirale de Fibonacci, hémisphère
 * visible uniquement) : aucun aléatoire, donc le rendu pré-rendu et le rendu client
 * sont identiques.
 */
const DOTS: Dot[] = (() => {
  const count = 460;
  const dots: Dot[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / (count - 1)) * 2;
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = i * golden;
    const x = Math.cos(theta) * ring;
    const z = Math.sin(theta) * ring;

    if (z < 0.18) continue;

    dots.push({
      cx: SIZE / 2 + x * RADIUS,
      cy: SIZE / 2 - y * RADIUS,
      r: 1.1 + z * 1.5,
      opacity: 0.16 + z * 0.62,
    });
  }

  return dots;
})();

/** Arcs de données : ils partent du centre et filent vers le bord de la sphère. */
const FLOWS = [18, 74, 128, 196, 250, 312].map((angle) => {
  const rad = (angle * Math.PI) / 180;
  const center = SIZE / 2;
  const endX = center + Math.cos(rad) * (RADIUS + 16);
  const endY = center + Math.sin(rad) * (RADIUS + 16);
  const controlX = center + Math.cos(rad) * (RADIUS * 0.6) - Math.sin(rad) * 22;
  const controlY = center + Math.sin(rad) * (RADIUS * 0.6) + Math.cos(rad) * 22;
  return `M${center} ${center} Q${controlX.toFixed(1)} ${controlY.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`;
});

const chips = [
  {
    className: "left-[6%] top-[18%] float-slow",
    label: "Commerces",
    path: "M4 9.5 5.5 4h13L20 9.5M4 9.5h16M4 9.5V19h16V9.5M9.5 19v-5h5v5",
  },
  {
    className: "right-[7%] top-[26%] float-slower",
    label: "Produits",
    path: "M4 4h7l9 9-7 7-9-9V4Zm3.5 3.5h.01",
  },
  {
    className: "left-[12%] bottom-[22%] float-slower",
    label: "Professionnels",
    path: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0",
  },
  {
    className: "right-[10%] bottom-[16%] float-slow",
    label: "Services",
    path: "M14.5 6.5a4 4 0 0 0 5 5L21 21l-3 0-9.5-9.5a4 4 0 0 1-5-5L6 5l3 3",
  },
];

export function AmbientGlobe({ className = "" }: { className?: string }) {
  return (
    <div className={`relative mx-auto w-full max-w-3xl ${className}`} aria-hidden="true">
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(closest-side, color-mix(in srgb, var(--upk-glow) calc(var(--upk-glow-strength) * 1.6), transparent), transparent 76%)",
          filter: "blur(34px)",
        }}
      />
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        width={SIZE}
        height={SIZE}
        className="relative mx-auto block h-auto w-full max-w-[27rem] sm:max-w-[30rem]"
        role="presentation"
      >
        <defs>
          <radialGradient id="globe-halo" cx="50%" cy="50%" r="50%">
            <stop offset="58%" stopColor="var(--upk-glow)" stopOpacity="0" />
            <stop offset="82%" stopColor="var(--upk-glow)" stopOpacity="0.16" />
            <stop offset="100%" stopColor="var(--upk-glow)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS + 44} fill="url(#globe-halo)" />
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke="var(--upk-glow)"
          strokeOpacity="0.35"
          strokeWidth="1"
        />
        <circle
          className="globe-orbit"
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS - 26}
          fill="none"
          stroke="var(--upk-glow)"
          strokeOpacity="0.28"
          strokeWidth="1"
          strokeDasharray="2 12"
        />
        <circle className="globe-core" cx={SIZE / 2} cy={SIZE / 2} r="5" fill="var(--upk-glow)" />
        <g
          fill="none"
          stroke="var(--upk-glow)"
          strokeLinecap="round"
          strokeWidth="0.9"
          strokeOpacity="0.5"
        >
          {FLOWS.map((path, index) => (
            <path
              key={path}
              className="globe-flow"
              d={path}
              style={{ animationDelay: `${-index * 1.1}s` }}
            />
          ))}
        </g>
        <ellipse
          cx={SIZE / 2}
          cy={SIZE / 2}
          rx={RADIUS + 26}
          ry={(RADIUS + 26) * 0.28}
          fill="none"
          stroke="var(--upk-glow)"
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        <g className="globe-spin">
          {DOTS.map((dot) => (
            <circle
              key={`${dot.cx.toFixed(1)}-${dot.cy.toFixed(1)}`}
              cx={dot.cx}
              cy={dot.cy}
              r={dot.r}
              fill="var(--upk-fg)"
              fillOpacity={dot.opacity}
            />
          ))}
        </g>
      </svg>

      {chips.map((chip) => (
        <span
          key={chip.label}
          className={`absolute hidden size-11 items-center justify-center rounded-2xl border border-hairline bg-card/70 text-muted-ink shadow-float backdrop-blur sm:inline-flex ${chip.className}`}
        >
          <svg
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={chip.path} />
          </svg>
        </span>
      ))}
    </div>
  );
}
