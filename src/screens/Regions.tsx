import { CITY_COUNTS } from "../engine/progress";
import { useEffect, useMemo, useRef, useState } from "react";
import type { RegionClue } from "../../content/region-clue";
import { REGION_SHORT } from "../../content/region-signs";
import { country, loadRegionShapes, REGION_COUNTRIES, regionClues, regionCountry, regionTopics } from "../data";
import { band, cardKey, cardPercent, goalOf } from "../engine/mastery";
import { holdsIn, KINDS, ofKind, placeClue, regionMastery, regionMistakes, regionScoreKey, TOPICS, type RegionKind, type RegionTopic } from "../engine/regions";
import { t } from "../i18n";
import { regionLayer, WorldMap, type Mark, type Paint } from "../map/WorldMap";
import { BAND_COLOR, EMPTY } from "../ui/colors";
import { useApp } from "../ui/state";
import { Zoom } from "../ui/Zoom";
import { Examples } from "../ui/ClueMedia";
import { Gear } from "../ui/Gear";
import { Legend, Swatches } from "../ui/Legend";
import { LevelPicker } from "../ui/LevelPicker";
import { plain } from "../ui/plain";
import { Tabs } from "../ui/Tabs";

export const bandColor = (percent: number, learned: number) => BAND_COLOR[band(percent, learned) as keyof typeof BAND_COLOR];

export const useRegionLayer = (code: string) => {
  const [layer, setLayer] = useState<ReturnType<typeof regionLayer>>();
  useEffect(() => { let on = true; void loadRegionShapes(code).then((s) => { if (on) { const c = regionCountry(code); setLayer(regionLayer(code, s, c.regions, c.view)); } }); return () => { on = false; }; }, [code]);
  return layer;
};

/** Bleibt gewählt, solange die App offen ist. */
let savedTopic: RegionTopic = "clues";
/** Was in diesem Land zu lernen ist: das zuletzt gewählte Thema, falls es das hier gibt. */
const topicFor = (code: string) => { const all = regionTopics(code); return all.includes(savedTopic) ? savedTopic : all[0]; };

function TopicPicker({ topics, topic, pick }: { topics: RegionTopic[]; topic: RegionTopic; pick: (x: RegionTopic) => void }) {
  return <div className="seg seg-wide" role="group" aria-label={t.regions.topicLabel}>{topics.map((x) => <button key={x} type="button" aria-pressed={topic === x} onClick={() => { savedTopic = x; pick(x); }}>{t.regions.topics[x]}</button>)}</div>;
}

/** Bleibt wie das Thema gewählt. Ohne Wert sind alle Merkmale dabei. */
let savedKind: RegionKind | undefined;
const allKinds = KINDS.filter((k) => REGION_COUNTRIES.some((c) => ofKind(regionClues(c.code), k).length));

/** Unterkategorie der Merkmale, zum Beispiel nur Vorwahlen. */
function KindPicker({ kinds, kind, pick, count }: { kinds: RegionKind[]; kind?: RegionKind; pick: (k?: RegionKind) => void; count?: (k?: RegionKind) => number }) {
  const row = useRef<HTMLDivElement>(null);
  // Der gewählte Knopf steht immer im sichtbaren Teil der Reihe.
  useEffect(() => { const el = row.current, on = el?.querySelector<HTMLElement>('[aria-pressed="true"]'); if (el && on) el.scrollLeft = on.offsetLeft - el.offsetLeft - (el.clientWidth - on.offsetWidth) / 2; }, [kind]);
  return <div ref={row} className="chips chips-kind" role="group" aria-label={t.regions.kindLabel}>{[undefined, ...kinds].map((k) => <button key={k ?? "all"} type="button" className="chip" aria-pressed={kind === k} onClick={() => { savedKind = k; pick(k); }}>{k ? t.regions.kinds[k] : t.regions.allKinds}{count && <small> {count(k)}</small>}</button>)}</div>;
}

/** Wie viele der grössten Städte gelernt werden. total: Städte in diesem Land, dann stehen nur Zahlen da, die hier etwas ändern. */
function CityPicker({ total = Infinity }: { total?: number }) {
  const { progress, update } = useApp(), now = progress.settings.cities;
  const counts = CITY_COUNTS.filter((n) => n < total);
  if (counts.length < 2) return null;
  return <div className="levels" role="group" aria-label={t.regions.cityCount}><p className="muted">{t.regions.cityCount}</p><div className="seg seg-wide">{counts.map((n) => <button key={n} type="button" aria-pressed={n === now || (n === 0 && now >= total)} onClick={() => update((p) => ({ ...p, settings: { ...p.settings, cities: n } }))}>{n || t.regions.allCities(total)}</button>)}</div></div>;
}

/** Länderwahl für die Regionen. */
export function Regions() {
  const { progress, go } = useApp();
  const [topic, setTopic] = useState(savedTopic), [chosen, setKind] = useState(savedKind), [find, setFind] = useState("");
  const kind = topic === "clues" ? chosen : undefined;
  const rows = useMemo(() => {
    const now = new Date();
    return REGION_COUNTRIES.map((c) => ({ c, clues: ofKind(regionClues(c.code, topic, progress.settings.cities), kind) })).filter((x) => x.clues.length).map(({ c, clues }) => ({ c, name: country(c.code).name, m: regionMastery(clues, progress, now) })).sort((a, b) => a.name.localeCompare(b.name, "de"));
  }, [topic, kind, progress]);
  const shown = rows.filter((r) => plain(r.name).includes(plain(find.trim())));
  return (
    <main className="page regions">
      <header className="page-head page-head-plain"><h1>{t.regions.title}</h1><Gear /></header>
      <div className="page-body">
        <TopicPicker topics={TOPICS} topic={topic} pick={setTopic} />
        {topic === "clues" && <KindPicker kinds={allKinds} kind={kind} pick={setKind} />}
        {topic === "cities" && <CityPicker />}
        <LevelPicker short />
        <p>{t.regions.intros[topic]}</p>
        {topic === "clues" && <details className="pro"><summary>{t.regions.pro.title}</summary><ol>{t.regions.pro.steps.map(([a, b]) => <li key={a}><b>{a}</b> {b}</li>)}</ol></details>}
        {rows.length > 30 && <input className="find" type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder={t.regions.search} aria-label={t.regions.search} />}
        <Legend />
        <ul className="rows">{shown.map(({ c, name, m }) => (
          <li key={c.code}><button type="button" onClick={() => go({ name: "region", code: c.code })}><i style={{ background: bandColor(m.percent, m.learned) }} /><span>{name}<small>{t.regions.clueCount[topic](m.total, c.regions.length)}</small></span><b>{m.percent}%</b></button></li>
        ))}</ul>
        {!shown.length && <p>{t.regions.noCountry}</p>}
      </div>
      <Tabs active="regions" />
    </main>
  );
}

/** Bild einer Karte: Foto, sonst Zeichnung. */
export const regionImage = (clue: RegionClue) => clue.photos?.[0].src ?? clue.drawing;

/** Foto des Merkmals, falls es eines gibt, sonst die Zeichnung oder der grosse Text. alt verrät nie die Lösung. */
export function RegionMedia({ clue, src, alt, small }: { clue: RegionClue; src?: string; alt: string; small?: boolean }) {
  const image = src ?? regionImage(clue);
  return image ? <Zoom src={image} alt={alt}><img className="media region-photo" src={image} alt={alt} draggable={false} /></Zoom> : <RegionText clue={clue} small={small} />;
}

export function RegionText({ clue, small }: { clue: RegionClue; small?: boolean }) {
  return <div lang={clue.category === "script" ? "und" : undefined} className={`media media-text${small ? " is-small" : ""}${(clue.text?.length ?? 0) > 14 ? " is-long" : ""}`}><span>{clue.text}</span></div>;
}

export const regionName = (code: string, region?: string) => regionCountry(code).regions.find((r) => r.code === region)?.name;

const HOLDS = "#2f9a50", ALSO = "#a4cf5c", PLAIN = "#a9b2b3";
/** Färbt, wo ein Merkmal gilt (dunkelgrün) und wo es auch vorkommt (hellgrün). */
export const cluePaint = (code: string, clue: RegionClue, ring?: Record<string, string>): Map<string, Paint> =>
  new Map(regionCountry(code).regions.map((r) => [r.code, { fill: clue.regions.includes(r.code) ? HOLDS : clue.alsoIn.includes(r.code) ? ALSO : PLAIN, ring: ring?.[r.code] }]));

export const cityMark = (c: RegionClue): Mark => ({ at: c.at!, name: c.title });

/** Wo die Stadt liegt, dazu die Region wie auf Schildern. */
export function CityFacts({ clue }: { clue: RegionClue }) {
  const code = clue.country, r = regionCountry(code).regions.find((x) => x.code === clue.regions[0])!;
  return (
    <>
      <p>{t.regions.lies(clue.title, r.name)}</p>
      {clue.text !== clue.title && <p><b>{t.regions.sign}:</b> <span lang="und">{clue.text}</span></p>}
      {clue.alsoIn.length > 0 && <p className="muted">{t.regions.sameName}: {clue.alsoIn.map((x) => regionName(code, x)).join(", ")}.</p>}
      {r.near.length > 0 && <p className="muted">{t.regions.near}: {r.near.map((x) => regionName(code, x)).join(", ")}.</p>}
    </>
  );
}

/** Was man zu einer Region wissen muss: Beschriftung, Kürzel und Nachbarn. */
export function PlaceFacts({ code, region }: { code: string; region: string }) {
  const r = regionCountry(code).regions.find((x) => x.code === region)!;
  return (
    <>
      {r.sign && <p><b>{t.regions.sign}:</b> <span lang="und">{r.sign}</span></p>}
      {r.short && <p><b>{t.regions.short[REGION_SHORT[code]]}:</b> {r.short}</p>}
      {r.near.length > 0 && <p><b>{t.regions.near}:</b> {r.near.map((x) => regionName(code, x)).join(", ")}.</p>}
    </>
  );
}

/** Karte eines Landes mit seinen Regionen, dazu Lernen, Quiz und alle Merkmale zum Nachschlagen. */
export function RegionScreen({ code }: { code: string }) {
  const { progress, go, back } = useApp();
  const layer = useRegionLayer(code), home = regionCountry(code), [topic, setTopic] = useState(() => topicFor(code)), places = topic === "places", cities = topic === "cities", most = progress.settings.cities, all = useMemo(() => regionClues(code, topic, most), [code, topic, most]);
  const [chosen, setKind] = useState(savedKind), kinds = topic === "clues" ? KINDS.filter((k) => ofKind(all, k).length) : [];
  // Fehlt die gewählte Unterkategorie in diesem Land, gelten alle Merkmale.
  const kind = chosen && kinds.includes(chosen) ? chosen : undefined, clues = useMemo(() => ofKind(all, kind), [all, kind]);
  const [region, setRegion] = useState<string>();
  const [open, setOpen] = useState<string>();
  const opened = useRef<HTMLLIElement>(null);
  // Auf der Karte angetippt: Der aufgeklappte Eintrag kommt in der Liste in Sicht. Steht er schon da, bewegt sich nichts.
  useEffect(() => { opened.current?.scrollIntoView({ block: "nearest" }); }, [region]);
  const now = new Date(), m = regionMastery(clues, progress, now), record = progress.highscores[regionScoreKey(code, topic, kind)]?.score;
  const shown = clues.find((c) => c.id === open);
  const paint = useMemo(() => {
    if (shown) return cluePaint(code, shown, region ? { [region]: "#0a4fa3" } : undefined);
    const at = new Date();
    return new Map<string, Paint>(home.regions.map((r) => { const x = regionMastery(clues.filter((c) => (cities ? c.regions[0] === r.code : holdsIn(c, r.code))), progress, at); return [r.code, { fill: x.total ? bandColor(x.percent, x.learned) : EMPTY, ring: r.code === region ? "#0a4fa3" : undefined, name: r.code === region ? r.name : undefined }]; }));
    // clues hängt nur von Land, Thema, Unterkategorie und Anzahl Städte ab
  }, [code, topic, clues, shown, region, progress]);
  const marks = useMemo(() => (cities ? shown ? [cityMark(shown)] : clues.filter((c) => c.regions[0] === region).map(cityMark) : undefined), [cities, clues, shown, region]);
  const cityList = cities ? clues.filter((c) => !region || c.regions[0] === region) : [];
  const byName = places ? [...home.regions].sort((a, b) => a.name.localeCompare(b.name, "de")) : [];
  const list = topic !== "clues" ? [] : region ? clues.filter((c) => holdsIn(c, region)) : clues;
  const groups = Object.entries(t.regions.categories).map(([k, name]) => ({ k, name, items: list.filter((c) => c.category === k) })).filter((g) => g.items.length);
  const wrong = regionMistakes(clues, progress);
  const play = (mode: "learn" | "quiz") => go({ name: "region-play", code, mode, topic, kind, run: Date.now() });
  return (
    <main className="home">
      {layer ? <WorldMap layer={layer} paint={paint} focus="all" onPick={(r) => { setOpen(undefined); setRegion(r === region ? undefined : r); }} marks={marks} label={t.regions.mapLabel(country(code).name)} redraw={progress.settings.theme} /> : <div className="map" />}
      <section className="sheet" aria-label={country(code).name}>
        <div className="sheet-head">
          <h1 className="town">{country(code).name}</h1>
          <span className="percent" style={{ ["--c" as string]: bandColor(m.percent, m.learned) }}>{m.percent}%</span>
          <Gear />
          <button type="button" className="icon-btn" aria-label={t.country.close} onClick={back}>×</button>
        </div>
        <TopicPicker topics={regionTopics(code)} topic={topic} pick={(x) => { setTopic(x); setOpen(undefined); setRegion(undefined); }} />
        {kinds.length > 1 && <KindPicker kinds={kinds} kind={kind} count={(k) => ofKind(all, k).length} pick={(k) => { setKind(k); setOpen(undefined); }} />}
        {cities && <CityPicker total={regionClues(code, topic).length} />}
        <p className="muted">{t.levels.at(progress.settings.level)}: {places ? t.regions.placesLearned(m.learned, m.total) : cities ? t.regions.citiesLearned(m.learned, m.total) : t.country.learned(m.learned, m.total)}{record ? ` · ${t.country.record}: ${record} ${t.country.points}` : ""}</p>
        <div className="dock-main">
          <button type="button" className="btn btn-main" onClick={() => play("learn")}>{t.country.learn}</button>
          <button type="button" className="btn btn-alt" onClick={() => play("quiz")}>{t.country.quiz}</button>
        </div>
        {wrong.length > 0 && <button type="button" className="btn btn-alt" onClick={() => go({ name: "region-play", code, mode: "learn", topic, kind, cards: wrong, run: Date.now() })}>{t.home.mistakes(wrong.length)}</button>}
        <LevelPicker />
        {shown ? <Swatches label={shown.title} items={[[HOLDS, t.regions.legendHolds], ...(shown.alsoIn.length ? [[ALSO, t.regions.legendAlso] as [string, string]] : [])]} /> : <Legend empty={[...paint.values()].some((x) => x.fill === EMPTY)} />}
        {places && <p className="muted">{t.regions.placesHint}</p>}
        {cities && <p className="muted">{t.regions.citiesHint}</p>}
        {places && <section className="region-group"><h2>{t.regions.placesList}</h2><ul>{byName.map((r) => {
          const card = progress.cards[cardKey(code, placeClue(code, r).id)];
          const on = r.code === region;
          return <li key={r.code} ref={on ? opened : undefined}><button type="button" aria-expanded={on} onClick={() => setRegion(on ? undefined : r.code)}><i style={{ background: bandColor(cardPercent(card, now, goalOf(progress)), card ? 1 : 0) }} /><span>{r.name}{r.sign && <small lang="und">{r.sign}</small>}</span>{r.short && <b>{r.short}</b>}</button>{on && <div className="region-more"><PlaceFacts code={code} region={r.code} /></div>}</li>;
        })}</ul></section>}
        {cities && region && <div className="region-head"><h2>{regionName(code, region)}</h2><button type="button" className="link" onClick={() => { setOpen(undefined); setRegion(undefined); }}>{t.regions.all}</button></div>}
        {cities && !cityList.length && <p>{t.regions.noCity(all.length < regionClues(code, topic).length)}</p>}
        {cities && cityList.length > 0 && <section className="region-group">{!region && <h2>{t.regions.citiesList}</h2>}<ul>{cityList.map((c) => {
          const card = progress.cards[cardKey(code, c.id)], on = open === c.id;
          return <li key={c.id}><button type="button" aria-pressed={on} onClick={() => setOpen(on ? undefined : c.id)}><i style={{ background: bandColor(cardPercent(card, now, goalOf(progress)), card ? 1 : 0) }} /><span>{c.title}{c.text !== c.title && <small lang="und">{c.text}</small>}</span><b className="in-region">{regionName(code, c.regions[0])}</b></button></li>;
        })}</ul></section>}
        {topic !== "clues" ? null : region ? <div className="region-head"><h2>{t.regions.inRegion(home.regions.find((r) => r.code === region)!.name)}</h2><button type="button" className="link" onClick={() => setRegion(undefined)}>{t.regions.all}</button></div> : <p className="muted">{t.regions.tapHint}</p>}
        {topic === "clues" && !groups.length && <p>{t.regions.none}</p>}
        {groups.map((g) => (
          <section key={g.k} className="region-group"><h2>{g.name}</h2><ul>{g.items.map((c) => {
            const card = progress.cards[cardKey(code, c.id)], on = open === c.id;
            return (
              <li key={c.id}>
                <button type="button" aria-expanded={on} onClick={() => setOpen(on ? undefined : c.id)}><i style={{ background: bandColor(cardPercent(card, now, goalOf(progress)), card ? 1 : 0) }} /><span>{c.title}{region && !c.regions.includes(region) && <small>{t.regions.sometimes}</small>}</span></button>
                {on && <div className="region-more">{c.photos ? <Examples items={c.photos} alt={c.title} place={(p) => regionName(code, p.region)} /> : c.drawing ? <div className="region-drawing"><RegionMedia clue={c} alt={c.title} /></div> : ["script", "road"].includes(c.category) && <RegionText clue={c} small />}<p>{c.explanation}</p><Where clue={c} />{c.mnemonic && <p className="memo"><b>{t.play.memo}:</b> {c.mnemonic}</p>}</div>}
              </li>
            );
          })}</ul></section>
        ))}
      </section>
    </main>
  );
}

/** Namen der Regionen, bei langen Listen gekürzt. Die Karte zeigt immer alle. */
export function Where({ clue }: { clue: RegionClue }) {
  const names = (codes: string[]) => { const n = codes.map((x) => regionCountry(clue.country).regions.find((r) => r.code === x)!.name); return n.length > 7 ? `${n.slice(0, 6).join(", ")} und ${t.regions.more(n.length - 6)}` : n.join(", "); };
  return <><p><b>{t.regions.holds}:</b> {names(clue.regions)}.</p>{clue.alsoIn.length > 0 && <p className="muted">{t.regions.also}: {names(clue.alsoIn)}.</p>}</>;
}
