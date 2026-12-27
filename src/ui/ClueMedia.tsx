import type { ClueRef } from "../engine/questions";

/** Zeigt ein Merkmal: Zeichnung oder grosser Text. alt verrät nie die Lösung. */
export function ClueMedia({ clue, alt, small }: { clue: ClueRef; alt: string; small?: boolean }) {
  if (clue.media.length) return <img className={clue.category === "flag" ? "media media-flag" : "media"} src={clue.media[0].src} alt={alt} draggable={false} />;
  const long = (clue.text?.length ?? 0) > 16;
  return <div className={`media media-text cat-${clue.category}${small ? " is-small" : ""}${long ? " is-long" : ""}`}><span>{clue.text}</span></div>;
}
