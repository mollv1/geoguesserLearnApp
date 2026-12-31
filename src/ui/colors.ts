import type { Category } from "../../content/types";
import { COUNTRIES, CLUES } from "../data";
import { band, countryMastery, type Band, type CountryMastery } from "../engine/mastery";
import type { Progress } from "../engine/progress";
import type { Paint } from "../map/WorldMap";

/** Von Rot bis Dunkelgrün: je grüner, desto sicherer. */
export const BAND_COLOR: Record<Exclude<Band, "none">, string> = { new: "#a9b2b3", red: "#d5493a", orange: "#ec8a2c", yellow: "#f3c835", lime: "#a4cf5c", green: "#2f9a50", gold: "#12582b" };
/** Gebiet, zu dem es beim gewählten Thema nichts zu lernen gibt. */
export const EMPTY = "#dfe3e1";

/** area: gewählter Kontinent. In seinen Ländern zählt nur, was dort auch gefragt wird. */
export const allMastery = (p: Progress, now: Date, category?: Category, area?: string[]): Map<string, CountryMastery> =>
  new Map(COUNTRIES.map((c) => [c.code, countryMastery(c.code, CLUES, p, now, category, area?.includes(c.code) ? area : undefined)] as const).filter(([, m]) => m.total > 0));

export function masteryPaint(m: Map<string, CountryMastery>, labels: boolean): Map<string, Paint> {
  return new Map([...m].map(([code, x]) => {
    const b = band(x.percent, x.learned);
    // Lange nicht geübte Länder verblassen: ab 90 % Erinnerung abwärts.
    const alpha = b === "new" || b === "gold" ? 1 : Math.max(0.4, Math.min(1, 0.4 + (x.memory - 0.5) * 1.5));
    return [code, { fill: BAND_COLOR[b as Exclude<Band, "none">], alpha, label: labels && x.learned ? `${x.percent}%` : undefined, ring: b === "gold" ? "#0b3a1c" : undefined }];
  }));
}
