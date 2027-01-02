import type { Category, Clue, Continent, Country, Media } from "../content/types";
import { tellsApart, type ClueRef } from "./engine/questions";
import index from "./generated/index.json";
import lookalikes from "./generated/lookalikes.json";
import mapShapes from "./generated/map.json";
import regions from "./generated/regions.json";
import type { RegionClue } from "../content/region-clue";
import cityData from "./generated/cities.json";
import { cityClue, placeClue, TOPICS, type City, type Region, type RegionTopic } from "./engine/regions";

export const VERSION: string = index.version;
export const COVERAGE_SOURCE: string = index.coverageSource;
export const COUNTRIES = index.countries as unknown as Country[];
export const CLUES = index.clues as unknown as ClueRef[];
export const SHAPES = mapShapes as unknown as Record<string, number[][][][]>;
type Group = { name: string; tell: Record<string, string> };
const GROUPS = lookalikes as unknown as Group[];
/** Gruppe zum Verwechseln ähnlicher Länder. Mit zweitem Land: die Gruppe, in der beide vorkommen. */
export const lookalikesOf = (code: string, other?: string): Group | undefined => GROUPS.find((g) => g.tell[code] && (!other || g.tell[other]));
export const DATA = { countries: COUNTRIES, clues: CLUES };

const countryByCode = new Map(COUNTRIES.map((c) => [c.code, c]));
const clueById = new Map(CLUES.map((c) => [c.id, c]));
export const country = (code: string): Country => countryByCode.get(code)!;
export const clueRef = (id: string): ClueRef => clueById.get(id)!;
/** Alte Spielstände können Merkmale enthalten, die es nicht mehr gibt. */
export const isClue = (id: string) => clueById.has(id);
export const CATEGORIES = [...new Set(CLUES.map((c) => c.category))] as Category[];
/** Alle Länder eines Kontinents, auf Wunsch samt denen mit wenig Street View. */
export const countriesIn = (area: Continent, partial: boolean): string[] => COUNTRIES.filter((c) => c.continent === area && (partial || c.coverage === "full")).map((c) => c.code);
/** Gibt es in dieser Kategorie etwas, das die Länder des Kontinents unterscheidet? */
export const hasLessons = (category: Category, area?: string[]): boolean => !area || CLUES.some((c) => c.category === category && c.confidence !== "unverified" && c.countries.some((x) => area.includes(x)) && tellsApart(c, area));


const files = import.meta.glob<{ default: Clue[] }>("./generated/countries/*.json");
/** Vollständige Merkmale eines Landes, erst bei Bedarf geladen. */
export const loadClues = async (code: string): Promise<Clue[]> => (await files[`./generated/countries/${code}.json`]()).default;
export const loadClue = async (id: string): Promise<Clue> => (await loadClues(clueRef(id).countries[0])).find((c) => c.id === id)!;

export type RegionCountry = { code: string; view?: [number, number, number, number]; regions: Region[] };
export const REGION_COUNTRIES = regions.countries as unknown as RegionCountry[];
const regionClueList = regions.clues as unknown as RegionClue[];
export const PHOTOS: Media[] = [...CLUES.flatMap((c) => c.media.filter((m) => m.kind === "photo")), ...regionClueList.flatMap((c) => c.photos ?? [])];
const placeClueList = REGION_COUNTRIES.flatMap((c) => c.regions.map((r) => placeClue(c.code, r)));
const byCountry = (list: RegionClue[]) => { const m = new Map<string, RegionClue[]>(); for (const c of list) m.set(c.country, [...(m.get(c.country) ?? []), c]); return m; };
const topicClues: Record<RegionTopic, Map<string, RegionClue[]>> = {
  clues: byCountry(regionClueList), places: byCountry(placeClueList),
  cities: new Map(Object.entries(cityData as unknown as Record<string, City[]>).map(([code, list]) => [code, list.map((c) => cityClue(code, c))])),
};
const regionClueById = new Map(Object.values(topicClues).flatMap((m) => [...m.values()].flat()).map((c) => [c.id, c]));
export const regionCountry = (code: string): RegionCountry => REGION_COUNTRIES.find((c) => c.code === code)!;
/** Alles, was es in diesem Land zu diesem Thema zu lernen gibt. Leer, wenn es das Thema dort nicht gibt. most: nur so viele der grössten Städte, 0 sind alle. */
export const regionClues = (code: string, topic: RegionTopic = "clues", most = 0): RegionClue[] => { const all = topicClues[topic].get(code) ?? []; return topic === "cities" && most ? all.slice(0, most) : all; };
export const regionTopics = (code: string) => TOPICS.filter((x) => regionClues(code, x).length);
export const regionClue = (id: string): RegionClue => regionClueById.get(id)!;
const regionFiles = import.meta.glob<{ default: Record<string, number[][][][]> }>("./generated/regions/*.json");
export const loadRegionShapes = async (code: string) => (await regionFiles[`./generated/regions/${code}.json`]()).default;
