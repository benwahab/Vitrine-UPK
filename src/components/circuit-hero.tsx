import type { CSSProperties } from "react";

type Node = { x: number; y: number; wire: string; icon: string };

const NODES: Node[] = [
  {
    x: 54,
    y: 46,
    wire: "M54 46H120L168 116H190",
    icon: "M4 9.5 5.5 4h13L20 9.5M4 9.5h16M4 9.5V19h16V9.5M9.5 19v-5h5v5",
  },
  { x: 24, y: 130, wire: "M24 130H110L122 140H188", icon: "M4 4h7l9 9-7 7-9-9V4Zm3.5 3.5h.01" },
  {
    x: 58,
    y: 218,
    wire: "M58 218H112L160 164H190",
    icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0",
  },
  {
    x: 126,
    y: 258,
    wire: "M126 258V232L206 196V172",
    icon: "M14.5 6.5a4 4 0 0 0 5 5L21 21h-3l-9.5-9.5a4 4 0 0 1-5-5L6 5l3 3",
  },
  { x: 386, y: 46, wire: "M386 46H320L272 116H250", icon: "M3 5h18v14H3zM3 9h18M6 7h.01" },
  { x: 416, y: 130, wire: "M416 130H330L318 140H252", icon: "M7 3h10v18H7zM11 18h2" },
  { x: 382, y: 218, wire: "M382 218H328L280 164H250", icon: "m9 8-4 4 4 4m6-8 4 4-4 4" },
  { x: 314, y: 258, wire: "M314 258V232L234 196V172", icon: "M4 20V10m6 10V4m6 16v-7m4 7H2" },
];

/** Puce centrale reliée à des icônes par des circuits parcourus d'impulsions. */
export function CircuitHero({ className = "" }: { className?: string }) {
  return (
    <div className={`relative mx-auto w-full max-w-2xl ${className}`} aria-hidden="true">
      <svg viewBox="0 0 440 290" width="440" height="290" className="h-auto w-full">
        <defs>
          <radialGradient id="chip-glow">
            <stop offset="0%" stopColor="var(--upk-glow)" stopOpacity="0.55" />
            <stop offset="100%" stopColor="var(--upk-glow)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle className="chip-pulse" cx="220" cy="140" r="86" fill="url(#chip-glow)" />

        <g fill="none" stroke="var(--upk-border)" strokeWidth="1">
          {NODES.map((node) => (
            <path key={node.wire} d={node.wire} />
          ))}
        </g>
        <g fill="none" stroke="var(--upk-glow)" strokeWidth="2" strokeLinecap="round">
          {NODES.map((node, index) => (
            <path
              key={node.wire}
              d={node.wire}
              pathLength={100}
              className="wire-pulse"
              style={{ animationDelay: `${(index * 0.45).toFixed(2)}s` }}
            />
          ))}
        </g>

        <g stroke="var(--upk-input)" strokeWidth="3" strokeLinecap="round">
          {[198, 209, 220, 231, 242].map((x) => (
            <path key={`v${x}`} d={`M${x} 102v8M${x} 170v8`} />
          ))}
          {[118, 129, 140, 151, 162].map((y) => (
            <path key={`h${y}`} d={`M182 ${y}h8M250 ${y}h8`} />
          ))}
        </g>
        <rect
          x="190"
          y="110"
          width="60"
          height="60"
          rx="13"
          fill="var(--upk-card)"
          stroke="var(--upk-glow)"
          strokeOpacity="0.55"
        />
        <text
          x="220"
          y="147"
          textAnchor="middle"
          fontSize="19"
          fontWeight="800"
          fill="var(--upk-fg)"
        >
          UPK
        </text>

        {NODES.map((node, index) => (
          <g key={node.icon} transform={`translate(${node.x - 18} ${node.y - 18})`}>
            <g className="node-pop" style={{ "--i": index } as CSSProperties}>
              <rect
                width="36"
                height="36"
                rx="11"
                fill="var(--upk-card)"
                stroke="var(--upk-border)"
              />
              <path
                transform="translate(6 6)"
                d={node.icon}
                fill="none"
                stroke="var(--upk-muted-fg)"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}
