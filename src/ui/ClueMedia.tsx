import type { Media } from "../../content/types";
import { photosFrom, type ClueRef } from "../engine/questions";
import { t } from "../i18n";
import { Zoom } from "./Zoom";

/** Ein Foto aus diesem Land, falls es eines gibt. seed (0 bis 1) hält die Wahl während einer Frage fest. */
export const pickPhoto = (clue: ClueRef, country: string | undefined, seed: number): Media | undefined => {
  const all = photosFrom(clue, country);
  return all[Math.floor(seed * all.length)];
};

/**
 * Das Bild, das ein Merkmal zeigt: das Foto aus dem gefragten Land, sonst die Zeichnung, sonst nur der Text.
 * Nie ein Foto aus einem anderen Land: Es zeigt Dinge, die dort nicht passen (Französisch unter Arabisch gibt es in Tunesien, nicht in Jordanien).
 */
export const imageOf = (clue: ClueRef, photo?: Media) => photo ?? clue.media.find((m) => m.kind === "svg");

/** Zeigt ein Merkmal: Foto, Zeichnung oder grosser Text. alt verrät nie die Lösung. marked: Merkmal in der Zeichnung einkreisen, erst nach der Antwort. */
export function ClueMedia({ clue, alt, small, photo, marked }: { clue: ClueRef; alt: string; small?: boolean; photo?: Media; marked?: boolean }) {
  const image = imageOf(clue, photo);
  if (image) {
    const src = (marked && image.marked) || image.src;
    const img = <img className={clue.category === "scene" ? "media media-scene" : "media"} src={src} alt={alt} draggable={false} />;
    return <Zoom src={src} alt={alt}>{img}</Zoom>;
  }
  const long = (clue.text?.length ?? 0) > 16;
  return <div className={`media media-text cat-${clue.category}${small ? " is-small" : ""}${long ? " is-long" : ""}`}><span>{clue.text}</span></div>;
}

/** Erklärung zum Bild: zuerst, was auf genau diesem Foto zu sehen ist, dann, was im ganzen Land typisch ist. */
export function Explanation({ text, photo }: { text?: string; photo?: Media }) {
  if (!photo?.shows) return <p>{text}</p>;
  return <><p className="shows"><b>{t.play.shows}:</b> {photo.shows}.</p><p><b>{t.play.typical}:</b> {text}</p></>;
}

/** Schrift auf einem Foto: Die gesuchten Zeichen stehen gross darunter. Nur nach der Antwort zeigen, die Zeichen verraten die Lösung. */
export function Letters({ clue, photo }: { clue: ClueRef; photo?: Media }) {
  return clue.category === "script" && photo ? <p className="letters" lang="und" aria-label={t.play.letters}>{clue.text}</p> : null;
}

const MAX_EXAMPLES = 8;
/** Weitere Fotos zu einem Merkmal: zuerst aus demselben Land, dann aus anderen. */
export const moreExamples = (clue: ClueRef, country: string, shown?: Media): Media[] => {
  const rest = photosFrom(clue).filter((m) => m.src !== shown?.src), own = rest.filter((m) => m.country === country);
  return [...own, ...rest.filter((m) => m.country !== country)].slice(0, MAX_EXAMPLES);
};

/** Reihe zum Wischen. Jedes Bild lässt sich vergrössern. place nennt den Ort, wenn er vom gefragten abweicht. */
export function Examples<T extends Media>({ items, alt, title, place }: { items: T[]; alt: string; title?: string; place?: (m: T) => string | undefined }) {
  if (!items.length) return null;
  return (
    <section className="examples">
      {title && <h3>{title}</h3>}
      <div className="shots">{items.map((m) => (
        <figure key={m.src}>
          <Zoom src={m.src} alt={alt}><img className="media" src={m.src} alt={alt} loading="lazy" draggable={false} /></Zoom>
          <figcaption>{place?.(m) && <b>{place(m)}</b>}{m.shows && <span>{m.shows}.</span>}<PhotoCredit photo={m} /></figcaption>
        </figure>
      ))}</div>
    </section>
  );
}

/** Bildnachweis, erst nach der Antwort zeigen. */
export function PhotoCredit({ photo }: { photo: Media }) {
  return <p className="credit">{t.play.photo}: <a href={photo.source} target="_blank" rel="noreferrer">{photo.author}</a>, {photo.licenseUrl ? <a href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license}</a> : photo.license}{photo.source.includes("mapillary.com") && <a href={photo.source} target="_blank" rel="noreferrer" className="mly"><img src="mapillary.svg" alt="Mapillary" /></a>}</p>;
}
