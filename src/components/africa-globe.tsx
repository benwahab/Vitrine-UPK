import { useTr } from "~/lib/i18n";
import { AFRICA_DOTS, NIAMEY, NIGER_PATH, OTHER_DOTS } from "~/components/africa-globe-data";

/** Globe en points centré sur l'Afrique, avec le Niger mis en avant. */
export function AfricaGlobe({ className = "" }: { className?: string }) {
  const tr = useTr();
  return (
    <svg
      viewBox="0 0 600 600"
      width="600"
      height="600"
      role="img"
      aria-label={tr("Globe centré sur l'Afrique, avec le Niger mis en avant")}
      className={`globe-rise mx-auto block h-auto w-full max-w-[38rem] ${className}`}
    >
      <defs>
        <radialGradient id="globe-body" cx="50%" cy="42%" r="58%">
          <stop offset="0%" stopColor="#2a1630" />
          <stop offset="72%" stopColor="#140a14" />
          <stop offset="100%" stopColor="#5a2008" />
        </radialGradient>
        <radialGradient id="globe-air">
          <stop offset="84%" stopColor="#ff5a1f" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#ff5a1f" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="300" cy="300" r="300" fill="url(#globe-air)" />
      <circle cx="300" cy="300" r="281" fill="url(#globe-body)" stroke="#ff8f52" />
      <g fill="none" strokeLinecap="round" strokeWidth="3.4">
        <path d={OTHER_DOTS} stroke="#ffffff" strokeOpacity="0.22" />
        <path d={AFRICA_DOTS} stroke="#ffffff" strokeOpacity="0.72" />
      </g>
      <path d={NIGER_PATH} className="niger-glow" fill="none" stroke="#ff6b35" strokeWidth="9" />
      <path d={NIGER_PATH} fill="#ff6b35" stroke="#ffffff" strokeWidth="1.2" />
      <circle className="niamey-ring" cx={NIAMEY.x} cy={NIAMEY.y} r="9" fill="none" stroke="#fff" />
      <circle cx={NIAMEY.x} cy={NIAMEY.y} r="3.5" fill="#ffffff" />
      <g aria-hidden="true">
        <path d={`M${NIAMEY.x} ${NIAMEY.y}L168 178`} fill="none" stroke="#ffffff" />
        <rect x="74" y="130" width="134" height="48" rx="24" fill="#ffffff" />
        <text x="141" y="163" textAnchor="middle" fontSize="28" fontWeight="700" fill="#0b0b0c">
          {tr("Niger")}
        </text>
      </g>
    </svg>
  );
}
