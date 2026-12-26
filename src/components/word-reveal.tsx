import { useTr } from "~/lib/i18n";
import { Fragment, type CSSProperties } from "react";

/**
 * Découpe un titre en mots animés l'un après l'autre. Le texte reste un texte normal
 * (espaces conservés) pour les lecteurs d'écran et les moteurs de recherche.
 */
export function WordReveal({ text, mode = "load" }: { text: string; mode?: "load" | "scroll" }) {
  const tr = useTr();
  return tr(text)
    .split(/\s+/)
    .map((word, index) => (
      <Fragment key={`${index}-${word}`}>
        {index > 0 ? " " : null}
        <span
          className={mode === "load" ? "word-in" : "word-scroll"}
          style={{ "--i": index } as CSSProperties}
        >
          {word}
        </span>
      </Fragment>
    ));
}
