import type { Category, Clue, Country } from "../content/types";
import type { ClueRef } from "./engine/questions";
import index from "./generated/index.json";
import mapShapes from "./generated/map.json";

export const VERSION: string = index.version;
export const COVERAGE_SOURCE: string = index.coverageSource;
export const COUNTRIES = index.countries as unknown as Country[];
export const CLUES = index.clues as unknown as ClueRef[];
export const SHAPES = mapShapes as unknown as Record<string, number[][][][]>;
export const DATA = { countries: COUNTRIES, clues: CLUES };

const countryByCode = new Map(COUNTRIES.map((c) => [c.code, c]));
const clueById = new Map(CLUES.map((c) => [c.id, c]));
export const country = (code: string): Country => countryByCode.get(code)!;
export const clueRef = (id: string): ClueRef => clueById.get(id)!;
export const CATEGORIES = [...new Set(CLUES.map((c) => c.category))] as Category[];

export const PHOTOS = CLUES.flatMap((c) => c.media.filter((m) => m.kind === "photo"));

const files = import.meta.glob<{ default: Clue[] }>("./generated/countries/*.json");
/** Vollständige Merkmale eines Landes, erst bei Bedarf geladen. */
export const loadClues = async (code: string): Promise<Clue[]> => (await files[`./generated/countries/${code}.json`]()).default;
export const loadClue = async (id: string): Promise<Clue> => (await loadClues(clueRef(id).countries[0])).find((c) => c.id === id)!;
