import type { Media } from "../../content/types";
import { photosFrom, type ClueRef } from "../engine/questions";
import { t } from "../i18n";
import { Zoom } from "./Zoom";

/** Ein Foto aus diesem Land, falls es eines gibt. seed (0 bis 1) hält die Wahl während einer Frage fest. */
export const pickPhoto = (clue: ClueRef, country: string | undefined, seed: number): Media | undefined => {
  const all = photosFrom(clue, country);
  return all[Math.floor(seed * all.length)];
};

/** Das Bild, das ein Merkmal zeigt: Foto oder Zeichnung. Manche Merkmale haben nur Fotos. */
export const imageOf = (clue: ClueRef, photo?: Media) => photo ?? clue.media.find((m) => m.kind === "svg") ?? clue.media[0];

/** Zeigt ein Merkmal: Foto, Zeichnung oder grosser Text. alt verrät nie die Lösung. plain: Bild ohne Vergrössern, zum Beispiel in einer Antwort. marked: Merkmal in der Zeichnung einkreisen, erst nach der Antwort. */
export function ClueMedia({ clue, alt, small, photo, plain, marked }: { clue: ClueRef; alt: string; small?: boolean; photo?: Media; plain?: boolean; marked?: boolean }) {
  const image = imageOf(clue, photo);
  if (image) {
    const src = (marked && image.marked) || image.src;
    const img = <img className={clue.category === "scene" ? "media media-scene" : "media"} src={src} alt={alt} draggable={false} />;
    return plain ? img : <Zoom src={src} alt={alt}>{img}</Zoom>;
  }
  const long = (clue.text?.length ?? 0) > 16;
  return <div className={`media media-text cat-${clue.category}${small ? " is-small" : ""}${long ? " is-long" : ""}`}><span>{clue.text}</span></div>;
}

/** Erklärung zum Bild: zuerst, was auf genau diesem Foto zu sehen ist, dann, was im ganzen Land typisch ist. */
export function Explanation({ text, photo }: { text?: string; photo?: Media }) {
  if (!photo?.shows) return <p>{text}</p>;
  return <><p className="shows"><b>{t.play.shows}:</b> {photo.shows}.</p><p><b>{t.play.typical}:</b> {text}</p></>;
}

/** Bildnachweis, erst nach der Antwort zeigen. */
export function PhotoCredit({ photo }: { photo: Media }) {
  return <p className="credit">{t.play.photo}: <a href={photo.source} target="_blank" rel="noreferrer">{photo.author}</a>, {photo.licenseUrl ? <a href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license}</a> : photo.license}{photo.source.includes("mapillary.com") && <a href={photo.source} target="_blank" rel="noreferrer" className="mly"><img src="mapillary.svg" alt="Mapillary" /></a>}</p>;
}
