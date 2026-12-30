import { createContext, useContext } from "react";
import type { Progress } from "../engine/progress";
import type { RegionKind, RegionMode, RegionTopic } from "../engine/regions";
import type { SessionConfig } from "../engine/session";

export type Screen = { name: "home" } | { name: "list" } | { name: "country"; code: string } | { name: "play"; config: SessionConfig; run: number } | { name: "regions" } | { name: "region"; code: string } | { name: "region-play"; code: string; mode: RegionMode; topic?: RegionTopic; kind?: RegionKind; run: number } | { name: "settings" } | { name: "formula" } | { name: "credits" };
export type AppState = {
  progress: Progress;
  update: (change: (p: Progress) => Progress) => void;
  go: (s: Screen, replace?: boolean) => void;
  back: () => void;
  play: (c: SessionConfig, replace?: boolean) => void;
};
export const AppContext = createContext<AppState>(null!);
export const useApp = () => useContext(AppContext);
