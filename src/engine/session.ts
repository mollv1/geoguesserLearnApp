import type { Category, Country } from "../../content/types";
import { autoLevel, cardKey } from "./mastery";
import type { Progress } from "./progress";
import { buildQuestion, pickType, shuffle, type ClueRef, type Level, type Question, type Random } from "./questions";
import { isDue } from "./srs";

export type Mode = "learn" | "quiz";
export type SessionConfig = { mode: Mode; countries: string[]; category?: Category };
export type Step = { kind: "intro"; country: string; clueId: string } | { kind: "question"; question: Question };

export const ROUND = 10;
const NEW_PER_ROUND = 5;

type Data = { countries: Country[]; clues: ClueRef[] };

/** Stellt eine Runde zusammen. Lernen: Fälliges zuerst, dann Neues mit kurzer Einführung. Quiz: gemischt aus allem. */
export function planSession(cfg: SessionConfig, data: Data, p: Progress, now: Date, random: Random): Step[] {
  const pool = cfg.countries.flatMap((country) => data.clues
    .filter((c) => c.countries.includes(country) && (!cfg.category || c.category === cfg.category) && c.confidence !== "unverified")
    .map((clue) => ({ country, clue, card: p.cards[cardKey(country, clue.id)] })));
  const mixed = shuffle(pool, random);
  const useful = (a: (typeof pool)[number], b: (typeof pool)[number]) => b.clue.usefulness - a.clue.usefulness || a.clue.difficulty - b.clue.difficulty;
  let picked: typeof pool;
  if (cfg.mode === "learn") {
    const due = mixed.filter((x) => x.card && isDue(x.card.srs, now)).sort((a, b) => a.card!.srs.dueAt.localeCompare(b.card!.srs.dueAt));
    const fresh = mixed.filter((x) => !x.card).sort(useful);
    const later = mixed.filter((x) => x.card && !isDue(x.card.srs, now)).sort((a, b) => a.card!.srs.dueAt.localeCompare(b.card!.srs.dueAt));
    picked = [...due.slice(0, ROUND - Math.min(NEW_PER_ROUND, fresh.length)), ...fresh.slice(0, NEW_PER_ROUND)];
    for (const x of [...later, ...due, ...fresh]) { if (picked.length >= ROUND) break; if (!picked.includes(x)) picked.push(x); }
  } else {
    // Nützliche Merkmale kommen häufiger dran.
    picked = mixed.map((x) => ({ x, w: random() ** (1 / x.clue.usefulness) })).sort((a, b) => b.w - a.w).map(({ x }) => x);
  }

  const steps: Step[] = [];
  const intros: Step[] = [];
  const usedClues = new Set<string>();
  let count = 0;
  for (const x of picked) {
    if (count >= ROUND) break;
    if (usedClues.has(x.clue.id) && picked.length > ROUND) continue;
    const q = questionFor(x.country, x.clue, cfg.mode, data, p, now, random);
    if (!q) continue;
    usedClues.add(x.clue.id); count++;
    if (cfg.mode === "learn" && !x.card) intros.push({ kind: "intro", country: x.country, clueId: x.clue.id }, { kind: "question", question: q });
    else steps.push({ kind: "question", question: q });
  }
  if (!intros.length) return steps;
  // Erst zeigen, dann nach etwas Abstand abfragen: je zwei Einführungen, dann deren Fragen, dazwischen Bekanntes.
  const out: Step[] = [];
  for (let i = 0; i < intros.length; i += 4) {
    const [i1, q1, i2, q2] = intros.slice(i, i + 4);
    out.push(i1, ...(i2 ? [i2] : []), ...steps.splice(0, 1), q1, ...(q2 ? [q2] : []));
  }
  return [...out, ...steps];
}

export function questionFor(country: string, clue: ClueRef, mode: Mode, data: Data, p: Progress, now: Date, random: Random): Question | null {
  const level: Level = p.settings.level || Math.max(autoLevel(p.cards[cardKey(country, clue.id)], now), mode === "quiz" ? 2 : 1) as Level;
  const confusedWith = Object.entries(p.confusions).filter(([k]) => k.startsWith(`${country}>`) || k.endsWith(`>${country}`)).map(([k]) => k.replace(country, "").replace(">", ""));
  const first = pickType(level, p.settings.mapQuestions, random);
  for (const type of [first, "image-to-country", "country-to-image"] as const) {
    const q = buildQuestion({ type, clue, country, level, ...data, confusedWith, random });
    if (q) return q;
  }
  return p.settings.mapQuestions ? buildQuestion({ type: "map", clue, country, level, ...data, random }) : null;
}

/** Falsch beantwortete Fragen kommen in derselben Runde einmal neu gemischt zurück. */
export function requeue(steps: Step[], at: number, q: Question, data: Data, p: Progress, now: Date, random: Random): Step[] {
  const clue = data.clues.find((c) => c.id === q.clueId);
  const again = clue && questionFor(q.country, clue, "learn", data, p, now, random);
  if (!again) return steps;
  const pos = Math.min(steps.length, at + 4);
  return [...steps.slice(0, pos), { kind: "question", question: again }, ...steps.slice(pos)];
}

/** Schlüssel für den Highscore: gleiche Auswahl, gleicher Rekord. */
export const scoreKey = (cfg: SessionConfig) => `${cfg.mode}:${cfg.category ?? "all"}:${[...cfg.countries].sort().join("")}`;
