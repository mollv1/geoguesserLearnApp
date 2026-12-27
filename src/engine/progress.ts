import type { ClueRef, Level, Question } from "./questions";
import { cardKey } from "./mastery";
import { newCard, review, type SrsCard } from "./srs";

export type CardState = { srs: SrsCard; history: { ok: boolean; level: Level; options: number }[] };
export type Settings = { theme: "system" | "light" | "dark"; sound: boolean; vibration: boolean; percentages: boolean; mapQuestions: boolean; updateCheck: boolean; partial: boolean; level: 0 | Level };
export type Progress = {
  version: 1;
  cards: Record<string, CardState>;
  /** «DE>AT»: Wie oft wurde AT getippt, obwohl DE richtig war. */
  confusions: Record<string, number>;
  highscores: Record<string, { score: number; date: string }>;
  settings: Settings;
};

export const emptyProgress = (): Progress => ({
  version: 1, cards: {}, confusions: {}, highscores: {},
  settings: { theme: "system", sound: true, vibration: true, percentages: false, mapQuestions: true, updateCheck: true, partial: false, level: 0 },
});

const HISTORY = 8;
const push = (card: CardState, entry: CardState["history"][number]): CardState["history"] => [...card.history, entry].slice(-HISTORY);

/** Verbucht eine Antwort. given ist ein Ländercode oder bei der Bildauswahl eine Merkmal-ID. */
export function applyAnswer(p: Progress, q: Question, given: string, ok: boolean, fast: boolean, clues: ClueRef[], now: Date): Progress {
  const key = cardKey(q.country, q.clueId), old = p.cards[key] ?? { srs: newCard(now), history: [] };
  const options = q.type === "map" ? 20 : q.options.length;
  const cards = { ...p.cards, [key]: { srs: review(old.srs, ok, fast, now), history: push(old, { ok, level: q.level, options }) } };
  const confusions = { ...p.confusions };
  if (!ok) {
    const clue = clues.find((c) => c.id === q.clueId);
    const other = q.type === "country-to-image" ? clues.find((c) => c.id === given)?.countries[0] : given;
    if (other && clue) {
      confusions[`${q.country}>${other}`] = (confusions[`${q.country}>${other}`] ?? 0) + 1;
      // Wer A mit B verwechselt, kennt auch B nicht sicher: bereits gelernte Karte von B zählt den Fehler mit.
      const twin = clues.find((c) => c.category === clue.category && c.countries.includes(other) && cards[cardKey(other, c.id)]);
      if (twin) { const k = cardKey(other, twin.id); cards[k] = { ...cards[k], history: push(cards[k], { ok: false, level: q.level, options }) }; }
    }
  }
  return { ...p, cards, confusions };
}

export function topConfusion(p: Progress, country: string): { country: string; count: number } | null {
  const sums = new Map<string, number>();
  for (const [k, n] of Object.entries(p.confusions)) {
    const [a, b] = k.split(">");
    if (a === country) sums.set(b, (sums.get(b) ?? 0) + n);
    if (b === country) sums.set(a, (sums.get(a) ?? 0) + n);
  }
  const best = [...sums].sort((a, b) => b[1] - a[1])[0];
  return best ? { country: best[0], count: best[1] } : null;
}

export class ImportError extends Error {}
/** Liest einen gespeicherten oder importierten Spielstand und ergänzt fehlende Felder. */
export function parseProgress(text: string): Progress {
  let raw: Partial<Progress>;
  try { raw = JSON.parse(text); } catch { throw new ImportError("not-json"); }
  if (!raw || typeof raw !== "object" || typeof raw.cards !== "object" || !raw.cards) throw new ImportError("not-metamap");
  if (typeof raw.version !== "number" || raw.version > 1) throw new ImportError("too-new");
  const base = emptyProgress();
  const cards = Object.fromEntries(Object.entries(raw.cards).filter(([, c]) => c && typeof c.srs?.dueAt === "string" && Array.isArray(c.history)));
  return { version: 1, cards, confusions: raw.confusions ?? {}, highscores: raw.highscores ?? {}, settings: { ...base.settings, ...raw.settings } };
}
