import { site } from "~/content/site";

/** Ouverture avec le logo, jouée une seule fois par visite, entièrement en CSS. */
export function Intro() {
  return (
    <div className="intro" aria-hidden="true">
      <img
        src={site.logo.src}
        alt=""
        width={site.logo.width}
        height={site.logo.height}
        className="intro-logo h-16 w-auto"
      />
    </div>
  );
}
