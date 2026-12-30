import { DefaultScheduler, Rating } from "ts-fsrs";

const scheduler = await DefaultScheduler({ version: "FSRS-7", desiredRetention: 0.9, enableFuzz: false });
type Card = ReturnType<typeof scheduler.newCard>;
type Dates = "dueAt" | "lastReviewAt";
/** FSRS-Karte mit Zeitpunkten als ISO-Text, damit sie sich als JSON speichern lässt. */
export type SrsCard = Omit<Card, Dates> & { dueAt: string; lastReviewAt: string | null };

const pack = (c: Card): SrsCard => ({ ...c, dueAt: c.dueAt.toISOString(), lastReviewAt: c.lastReviewAt?.toISOString() ?? null });
const unpack = (c: SrsCard): Card => ({ ...c, dueAt: new Date(c.dueAt), lastReviewAt: c.lastReviewAt ? new Date(c.lastReviewAt) : null }) as Card;

export const newCard = (now: Date): SrsCard => pack(scheduler.newCard({ now }));
export const review = (card: SrsCard, ok: boolean, fast: boolean, now: Date): SrsCard =>
  pack(scheduler.review({ card: unpack(card), grade: ok ? (fast ? Rating.Easy : Rating.Good) : Rating.Again, now }).card);
export const isDue = (card: SrsCard, now: Date) => new Date(card.dueAt) <= now;
/** Wahrscheinlichkeit von 0 bis 1, dass das Merkmal jetzt noch erinnert wird. */
export function retrievability(card: SrsCard, now: Date): number {
  if (!card.lastReviewAt) return 0;
  const days = Math.max(0, (now.getTime() - new Date(card.lastReviewAt).getTime()) / 86_400_000);
  return scheduler.model.forgettingCurve(unpack(card), days);
}

/** So viel Neues bringt eine Runde höchstens, und so viel mindestens, wenn viel zu wiederholen ist. */
export const NEW_MOST = 7, NEW_LEAST = 3;
