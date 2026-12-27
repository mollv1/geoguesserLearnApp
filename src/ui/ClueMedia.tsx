import type { Media } from "../../content/types";
import { photosFrom, type ClueRef } from "../engine/questions";
import { t } from "../i18n";

/** Ein Foto aus diesem Land, falls es eines gibt. seed (0 bis 1) hält die Wahl während einer Frage fest. */
export const pickPhoto = (clue: ClueRef, country: string | undefined, seed: number): Media | undefined => {
  const all = photosFrom(clue, country);
  return all[Math.floor(seed * all.length)];
};

/** Zeigt ein Merkmal: Foto, Zeichnung oder grosser Text. alt verrät nie die Lösung. */
export function ClueMedia({ clue, alt, small, photo }: { clue: ClueRef; alt: string; small?: boolean; photo?: Media }) {
  const drawing = clue.media.find((m) => m.kind === "svg");
  if (photo) return <img className="media" src={photo.src} alt={alt} draggable={false} />;
  if (drawing) return <img className={clue.category === "flag" ? "media media-flag" : "media"} src={drawing.src} alt={alt} draggable={false} />;
  const long = (clue.text?.length ?? 0) > 16;
  return <div className={`media media-text cat-${clue.category}${small ? " is-small" : ""}${long ? " is-long" : ""}`}><span>{clue.text}</span></div>;
}

/** Bildnachweis, erst nach der Antwort zeigen. */
export function PhotoCredit({ photo }: { photo: Media }) {
  return <p className="credit">{t.play.photo}: <a href={photo.source} target="_blank" rel="noreferrer">{photo.author}</a>, {photo.licenseUrl ? <a href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license}</a> : photo.license}{photo.source.includes("mapillary.com") && <a href={photo.source} target="_blank" rel="noreferrer" className="mly"><img src="mapillary.svg" alt="Mapillary" /></a>}</p>;
}
