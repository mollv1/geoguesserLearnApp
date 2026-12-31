import type { Clue } from "../../content/types";
import { inLessons, tellsApart, type ClueRef, type Level } from "./questions";
import { retrievability } from "./srs";
import type { CardState, Progress } from "./progress";

/** Formel für eine Karte (ein Merkmal in einem Land). Wird auf der Info-Seite erklärt. */
export const WEIGHTS = { accuracy: 0.5, memory: 0.25, difficulty: 0.25, evidenceAnswers: 4 };

/** Trefferquote mit Rate-Korrektur: Ein Fehler bei n Antworten zieht 1/(n−1) ab. Neuere Antworten zählen mehr. */
export function accuracy(history: CardState["history"]): number {
  let sum = 0, total = 0;
  history.forEach((h, i) => {
    const w = 1 + i / 2;
    sum += w * (h.ok ? 1 : -1 / (Math.max(2, h.options) - 1));
    total += w;
  });
  return total ? Math.max(0, sum / total) : 0;
}

/** Volle Punkte für die Stufe gibt es auf der gewählten Stufe, bei «Auto» erst auf der höchsten. */
export const goalOf = (p: Progress): Level => p.settings.level || 4;

export function cardMastery(card: CardState | undefined, now: Date, goal: Level = 4): number {
  if (!card || !card.history.length) return 0;
  const evidence = Math.min(1, card.history.length / WEIGHTS.evidenceAnswers);
  const level = Math.min(1, Math.max(0, ...card.history.filter((h) => h.ok).map((h) => h.level)) / goal);
  return evidence * (WEIGHTS.accuracy * accuracy(card.history) + WEIGHTS.memory * (level ? retrievability(card.srs, now) : 0) + WEIGHTS.difficulty * level);
}

/** Ab 95 % gilt etwas als gemeistert. Genau 100 % wären sonst unerreichbar, weil die Erinnerung schon kurz nach der Antwort leicht sinkt. Schwache Teile verhindern es. */
export const fullAt = (percent: number, solid: boolean): number => Math.floor(percent >= 95 && solid ? 100 : Math.min(99, percent));
export const SOLID = 85;
export const cardPercent = (card: CardState | undefined, now: Date, goal: Level): number => fullAt(cardMastery(card, now, goal) * 100, true);

export const cardKey = (country: string, clueId: string) => `${country}|${clueId}`;

export type CountryMastery = { percent: number; byCategory: Map<Clue["category"], number>; learned: number; total: number; memory: number };

/** area: gewählter Kontinent. Was dort nie gefragt wird, weil es fast überall gleich ist, zählt dann auch nicht. Sonst wären 100 % unerreichbar. */
export function countryMastery(country: string, clues: ClueRef[], progress: Progress, now: Date, category?: Clue["category"], area?: string[]): CountryMastery {
  let sum = 0, weight = 0, learned = 0, total = 0, mem = 0;
  const cat = new Map<Clue["category"], [number, number]>();
  for (const c of clues) {
    if (!c.countries.includes(country) || (category ? c.category !== category : !inLessons(c, country, clues)) || (area && !tellsApart(c, area))) continue;
    const card = progress.cards[cardKey(country, c.id)], m = cardMastery(card, now, goalOf(progress));
    sum += m * c.usefulness; weight += c.usefulness; total++;
    if (card?.history.length) { learned++; mem += retrievability(card.srs, now); }
    const [a, b] = cat.get(c.category) ?? [0, 0];
    cat.set(c.category, [a + m * c.usefulness, b + c.usefulness]);
  }
  const byCategory = new Map([...cat].map(([k, [a, b]]) => [k, (a / b) * 100]));
  const percent = weight ? (sum / weight) * 100 : 0;
  // 100 % gibt es nur, wenn jede Kategorie sitzt.
  const allSolid = [...byCategory.values()].every((v) => v >= SOLID);
  return { percent: fullAt(percent, allSolid), byCategory, learned, total, memory: learned ? mem / learned : 1 };
}

export type Band = "none" | "new" | "red" | "orange" | "yellow" | "lime" | "green" | "gold";
export const band = (percent: number, learned: number): Band =>
  !learned ? "new" : percent >= 100 ? "gold" : percent >= 80 ? "green" : percent >= 60 ? "lime" : percent >= 40 ? "yellow" : percent >= 20 ? "orange" : "red";

/** Automatische Stufe pro Karte: steigt mit der Beherrschung und fällt bei Fehlern wieder. */
export function autoLevel(card: CardState | undefined, now: Date): Level {
  const m = cardMastery(card, now);
  return m < 0.3 ? 1 : m < 0.5 ? 2 : m < 0.75 ? 3 : 4;
}
