import { createContext, useContext } from "react";
import type { Progress } from "../engine/progress";
import type { RegionKind, RegionMode, RegionTopic } from "../engine/regions";
import type { SessionConfig } from "../engine/session";

export type Screen = { name: "home" } | { name: "list" } | { name: "country"; code: string } | { name: "play"; config: SessionConfig; run: number } | { name: "pro"; /** Länder, aus denen gefragt wird. */ pool: string[]; /** Gewählter Kontinent oder «all». */ area: string; run: number } | { name: "regions" } | { name: "region"; code: string } | { name: "region-play"; code: string; mode: RegionMode; topic?: RegionTopic; kind?: RegionKind; /** Nur diese Merkmale üben, zum Beispiel die Fehler. */ cards?: string[]; run: number } | { name: "settings" } | { name: "formula" } | { name: "credits" };
/** Seiten, die sich über die jetzige Ansicht legen. Diese bleibt darunter stehen, samt laufender Runde. */
export const isOverlay = (s: Screen) => s.name === "settings" || s.name === "formula" || s.name === "credits";
export type AppState = {
  progress: Progress;
  screen: Screen;
  /** restart: Der Lernstand ist danach ein anderer (Stufe gewechselt, importiert, gelöscht). Eine laufende Runde beginnt dann neu. */
  update: (change: (p: Progress) => Progress, restart?: boolean) => void;
  go: (s: Screen, replace?: boolean) => void;
  back: () => void;
  /** Hinter den Einstellungen wartet eine Runde. */
  inRound: boolean;
  play: (c: SessionConfig, replace?: boolean) => void;
};
export const AppContext = createContext<AppState>(null!);
export const useApp = () => useContext(AppContext);
