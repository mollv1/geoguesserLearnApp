import type { Category } from "./types";

/** Diese Kategorien werden nur mit echten Fotos gezeigt, nie als Zeichnung. */
export const PHOTO_ONLY = new Set<Category>(["plate", "taxi"]);
/** Vom Google-Auto gibt es keine freien Fotos. Diese Merkmale stehen in Worten da, mit Link zu Bildern im Netz. */
export const TEXT_ONLY = new Set<Category>(["car"]);

/**
 * Stillgelegte Merkmale: Sie helfen beim Spielen nicht und werden nicht mehr gelernt.
 * Die IDs bleiben reserviert, damit alte Spielstände gültig bleiben. Nie für etwas anderes verwenden.
 * - Stoppschilder mit eigener Schrift: Die Schrift verrät das Land schon.
 * - Muster, die in halb Europa gleich sind, trennen nichts.
 * - Seltene Poller ohne Foto, die man im Spiel kaum sieht.
 */
export const RETIRED = new Set([
  ...["th", "la", "kh", "tw", "hk", "jp", "kr", "mn", "ar", "stop"].map((x) => `stop-sign:${x}`),
  // Nur an einzelnen Orten zu sehen.
  "car:za-camo", "car:mg-ox", "car:vn-moto", "car:vi-truck",
  "plate:eu", "plate:ru", "warning-sign:white", "road-line:edge-only",
  ...["br", "us", "gt", "rw", "tn", "kg", "my"].map((x) => `bollard:${x}`),
]);
