import type { ClueRef, Level, Question } from "./questions";
import { cardKey, WEIGHTS } from "./mastery";
import { isDue, newCard, review, type SrsCard } from "./srs";

export type CardState = { srs: SrsCard; history: { ok: boolean; level: Level; options: number }[] };
export type Settings = { theme: "system" | "light" | "dark"; sound: boolean; vibration: boolean; percentages: boolean; updateCheck: boolean; partial: boolean; level: 0 | Level; /** So viele der grössten Städte eines Landes werden gelernt. 0: alle. */ cities: CityCount };
export type CityCount = 0 | 25 | 50 | 75 | 100;
export const CITY_COUNTS: CityCount[] = [25, 50, 75, 100, 0];
/** Lernstand einer Schwierigkeitsstufe. */
export type LevelState = Pick<Progress, "cards" | "confusions" | "highscores">;
/** cards, confusions und highscores gehören immer zur gewählten Stufe (settings.level). Die anderen Stufen liegen in others. */
export type Progress = {
  version: 2;
  cards: Record<string, CardState>;
  /** «DE>AT»: Wie oft wurde AT getippt, obwohl DE richtig war. */
  confusions: Record<string, number>;
  highscores: Record<string, { score: number; date: string }>;
  /** Lernstand der gerade nicht gewählten Stufen. */
  others: Partial<Record<0 | Level, LevelState>>;
  /** Stufe, bei der ein Lernstand aus der Zeit vor den Stufen zählt. */
  moved?: 0 | Level;
  settings: Settings;
};

export const emptyProgress = (): Progress => ({
  version: 2, cards: {}, confusions: {}, highscores: {}, others: {},
  settings: { theme: "system", sound: true, vibration: true, percentages: false, updateCheck: true, partial: false, level: 0, cities: 50 },
});

const levelState = (p: Partial<LevelState>): LevelState => ({ cards: p.cards ?? {}, confusions: p.confusions ?? {}, highscores: p.highscores ?? {} });

/** Wechselt die Stufe. Jede Stufe hat ihren eigenen Lernstand, der jetzige bleibt aufbewahrt. */
export function switchLevel(p: Progress, level: 0 | Level): Progress {
  const now = p.settings.level;
  if (level === now) return p;
  const { [level]: next, ...rest } = p.others;
  return { ...p, ...levelState(next ?? {}), others: { ...rest, [now]: levelState(p) }, settings: { ...p.settings, level } };
}

/** Löscht den Lernstand der gewählten Stufe oder aller Stufen. Die Einstellungen bleiben. */
export function resetProgress(p: Progress, all: boolean): Progress {
  const { moved, ...rest } = p, keep = !all && moved !== undefined && moved !== p.settings.level;
  return { ...rest, ...levelState({}), others: all ? {} : p.others, ...(keep && { moved }) };
}

/** Wiederholen: fällig oder zuletzt falsch. Was sitzt, bleibt bis zu seinem Termin in Ruhe. */
export const isRepeat = (card: CardState | undefined, now: Date): boolean => !!card && (isDue(card.srs, now) || card.history.at(-1)?.ok === false);
/** Noch zu festigen: Volle Punkte gibt es erst nach 4 Antworten und mit einer richtigen auf der Zielstufe. */
export const isLoose = (card: CardState | undefined, now: Date, goal: Level): boolean =>
  !!card && !isRepeat(card, now) && (card.history.length < WEIGHTS.evidenceAnswers || !card.history.some((h) => h.ok && h.level >= goal));
/** Am längsten nicht geübt zuerst. So geht das Lernen immer weiter, und jede Karte kommt erst wieder, wenn alle anderen dran waren. */
export const byRest = (a: CardState | undefined, b: CardState | undefined): number => (a?.srs.lastReviewAt ?? "").localeCompare(b?.srs.lastReviewAt ?? "") || (a?.srs.dueAt ?? "").localeCompare(b?.srs.dueAt ?? "");

const HISTORY = 8;
const push = (card: CardState, entry: CardState["history"][number]): CardState["history"] => [...card.history, entry].slice(-HISTORY);

/** Verbucht eine Antwort. given ist ein Ländercode. */
export function applyAnswer(p: Progress, q: Question, given: string, ok: boolean, fast: boolean, clues: ClueRef[], now: Date): Progress {
  const key = cardKey(q.country, q.clueId), old = p.cards[key] ?? { srs: newCard(now), history: [] };
  const options = q.options.length || 20;
  const cards = { ...p.cards, [key]: { srs: review(old.srs, ok, fast, now), history: push(old, { ok, level: q.level, options }) } };
  const confusions = { ...p.confusions };
  if (!ok) {
    const clue = clues.find((c) => c.id === q.clueId);
    if (clue) {
      confusions[`${q.country}>${given}`] = (confusions[`${q.country}>${given}`] ?? 0) + 1;
      // Wer A mit B verwechselt, kennt auch B nicht sicher: bereits gelernte Karte von B zählt den Fehler mit.
      const twin = clues.find((c) => c.category === clue.category && c.countries.includes(given) && cards[cardKey(given, c.id)]);
      if (twin) { const k = cardKey(given, twin.id); cards[k] = { ...cards[k], history: push(cards[k], { ok: false, level: q.level, options }) }; }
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
  if (typeof raw.version !== "number" || raw.version > 2) throw new ImportError("too-new");
  const base = emptyProgress();
  const clean = (s: Partial<LevelState>): LevelState => levelState({ ...s, cards: Object.fromEntries(Object.entries(s.cards ?? {}).filter(([, c]) => c && typeof c.srs?.dueAt === "string" && Array.isArray(c.history))) });
  const settings = { ...base.settings, ...raw.settings }, own = clean(raw);
  if (!CITY_COUNTS.includes(settings.cities)) settings.cities = base.settings.cities;
  const others: Progress["others"] = {};
  for (const l of [0, 1, 2, 3, 4] as const) if (l !== settings.level && raw.others?.[l]) others[l] = clean(raw.others[l]);
  // Bis 0.20.0 gab es nur einen Lernstand. Er zählt bei der Stufe weiter, die gerade gewählt ist.
  const moved = raw.version < 2 ? (Object.keys(own.cards).length ? settings.level : undefined) : raw.moved;
  return { version: 2, ...own, others, ...(moved !== undefined && { moved }), settings };
}
