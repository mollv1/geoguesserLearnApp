import type { Category, Clue, Country, Media } from "../content/types";
import type { ClueRef } from "./engine/questions";
import index from "./generated/index.json";
import lookalikes from "./generated/lookalikes.json";
import mapShapes from "./generated/map.json";
import places from "./generated/places.json";
import regions from "./generated/regions.json";
import type { RegionClue } from "../content/region-clue";
import type { Region } from "./engine/regions";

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


const files = import.meta.glob<{ default: Clue[] }>("./generated/countries/*.json");
/** Vollständige Merkmale eines Landes, erst bei Bedarf geladen. */
export const loadClues = async (code: string): Promise<Clue[]> => (await files[`./generated/countries/${code}.json`]()).default;
export const loadClue = async (id: string): Promise<Clue> => (await loadClues(clueRef(id).countries[0])).find((c) => c.id === id)!;

export type RegionCountry = { code: string; view?: [number, number, number, number]; regions: Region[] };
export const REGION_COUNTRIES = regions.countries as unknown as RegionCountry[];
const regionClueList = regions.clues as unknown as RegionClue[];
export const PHOTOS: Media[] = [...CLUES.flatMap((c) => c.media.filter((m) => m.kind === "photo")), ...regionClueList.flatMap((c) => c.photos ?? [])];
const regionClueById = new Map(regionClueList.map((c) => [c.id, c]));
export const regionCountry = (code: string): RegionCountry => REGION_COUNTRIES.find((c) => c.code === code)!;
export const regionClues = (code: string): RegionClue[] => regionClueList.filter((c) => c.country === code);
export const regionClue = (id: string): RegionClue => regionClueById.get(id)!;
const regionFiles = import.meta.glob<{ default: Record<string, number[][][][]> }>("./generated/regions/*.json");
export const loadRegionShapes = async (code: string) => (await regionFiles[`./generated/regions/${code}.json`]()).default;

const placesByCountry = places as unknown as Record<string, [number, number][]>;
/** Zufälliger Ort an einer Strasse in Google Street View, Blick aufs Auto oder in den Himmel. Offizieller Maps-Link, braucht keinen Schlüssel. */
export const streetViewLink = (code: string, up: boolean): string | undefined => {
  const all = placesByCountry[code];
  if (!all?.length) return undefined;
  const [lng, lat] = all[Math.floor(Math.random() * all.length)];
  return `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat},${lng}&heading=0&pitch=${up ? 60 : -60}&fov=90`;
};
