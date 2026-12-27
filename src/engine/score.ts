import type { Level } from "./questions";

export const BASE_POINTS = 100;
export const SPEED_POINTS = 50;
export const SPEED_WINDOW_MS = 8000;
/** Grundwert × Stufe, dazu bis zu 50 Punkte für Tempo. Kombos folgen in Phase 3. */
export function points(ok: boolean, level: Level, ms: number): number {
  if (!ok) return 0;
  return BASE_POINTS * level + Math.round(SPEED_POINTS * Math.max(0, 1 - ms / SPEED_WINDOW_MS));
}
