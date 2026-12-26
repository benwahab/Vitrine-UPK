/** Petites animations décoratives : concevoir, développer, exploiter. */
export function MiniVisual({ index }: { index: number }) {
  const kind = index % 3;
  return (
    <div
      aria-hidden="true"
      className="bento-media mb-6 h-36 overflow-hidden rounded-2xl border border-hairline"
    >
      <svg viewBox="0 0 320 144" className="h-full w-full" preserveAspectRatio="xMidYMid meet">
        {kind === 0 ? (
          <g fill="none" stroke="#ff8f52" strokeWidth="1.5">
            <rect x="50" y="22" width="220" height="100" rx="10" strokeOpacity="0.5" />
            <rect className="draw" pathLength={100} x="64" y="36" width="80" height="72" rx="6" />
            <rect
              className="draw draw-2"
              pathLength={100}
              x="156"
              y="36"
              width="100"
              height="30"
              rx="6"
            />
            <rect
              className="draw draw-3"
              pathLength={100}
              x="156"
              y="78"
              width="100"
              height="30"
              rx="6"
            />
          </g>
        ) : null}
        {kind === 1 ? (
          <g strokeWidth="6" strokeLinecap="round">
            {[
              [60, 110, "#ff6b35"],
              [78, 190, "#ffffff"],
              [78, 150, "#ff8f52"],
              [96, 120, "#ffffff"],
              [60, 90, "#ff6b35"],
            ].map(([x, width, color], line) => (
              <path
                key={line}
                d={`M${x} ${36 + line * 18}h${width}`}
                pathLength={100}
                className={`type-line type-${line}`}
                stroke={String(color)}
                strokeOpacity="0.7"
              />
            ))}
          </g>
        ) : null}
        {kind === 2 ? (
          <g fill="none">
            <path d="M40 36h240M40 72h240M40 108h240" stroke="#ffffff" strokeOpacity="0.1" />
            <path
              className="draw"
              pathLength={100}
              d="M40 112 80 92l34 8 42-40 36 16 40-36 48-12"
              stroke="#ff6b35"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <circle className="globe-core" cx="280" cy="28" r="5" fill="#ffffff" />
          </g>
        ) : null}
      </svg>
    </div>
  );
}
