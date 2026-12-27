import { useEffect, useMemo, useState } from "react";
import type { RegionClue } from "../../content/region-clue";
import { country, loadRegionShapes, REGION_COUNTRIES, regionClues, regionCountry } from "../data";
import { band, cardKey, cardMastery } from "../engine/mastery";
import { holdsIn, regionMastery, regionScoreKey } from "../engine/regions";
import { t } from "../i18n";
import { regionLayer, WorldMap, type Paint } from "../map/WorldMap";
import { BAND_COLOR } from "../ui/colors";
import { useApp } from "../ui/state";
import { Zoom } from "../ui/Zoom";
import { Examples } from "../ui/ClueMedia";
import { LevelPicker } from "../ui/LevelPicker";
import { Tabs } from "../ui/Tabs";

export const bandColor = (percent: number, learned: number) => BAND_COLOR[band(percent, learned) as keyof typeof BAND_COLOR];

export const useRegionLayer = (code: string) => {
  const [layer, setLayer] = useState<ReturnType<typeof regionLayer>>();
  useEffect(() => { let on = true; void loadRegionShapes(code).then((s) => { if (on) { const c = regionCountry(code); setLayer(regionLayer(code, s, c.regions, c.view)); } }); return () => { on = false; }; }, [code]);
  return layer;
};

/** Länderwahl für die Regionen. */
export function Regions() {
  const { progress, go } = useApp();
  const now = new Date();
  const rows = REGION_COUNTRIES.map((c) => ({ c, name: country(c.code).name, m: regionMastery(regionClues(c.code), progress, now) })).sort((a, b) => a.name.localeCompare(b.name, "de"));
  return (
    <main className="page regions">
      <header className="page-head page-head-plain"><h1>{t.regions.title}</h1></header>
      <div className="page-body">
        <p>{t.regions.intro}</p>
        <details className="pro"><summary>{t.regions.pro.title}</summary><ol>{t.regions.pro.steps.map(([a, b]) => <li key={a}><b>{a}</b> {b}</li>)}</ol></details>
        <ul className="rows">{rows.map(({ c, name, m }) => (
          <li key={c.code}><button type="button" onClick={() => go({ name: "region", code: c.code })}><i style={{ background: bandColor(m.percent, m.learned) }} /><span>{name}<small>{t.regions.clueCount(m.total, c.regions.length)}</small></span><b>{m.percent}%</b></button></li>
        ))}</ul>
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

/** Karte eines Landes mit seinen Regionen, dazu Lernen, Quiz und alle Merkmale zum Nachschlagen. */
export function RegionScreen({ code }: { code: string }) {
  const { progress, go, back } = useApp();
  const layer = useRegionLayer(code), home = regionCountry(code), clues = regionClues(code);
  const [region, setRegion] = useState<string>();
  const [open, setOpen] = useState<string>();
  const now = new Date(), m = regionMastery(clues, progress, now), record = progress.highscores[regionScoreKey(code)]?.score;
  const shown = clues.find((c) => c.id === open);
  const paint = useMemo(() => {
    if (shown) return cluePaint(code, shown, region ? { [region]: "#0a4fa3" } : undefined);
    const at = new Date();
    return new Map<string, Paint>(home.regions.map((r) => { const x = regionMastery(clues.filter((c) => holdsIn(c, r.code)), progress, at); return [r.code, { fill: bandColor(x.percent, x.learned), ring: r.code === region ? "#0a4fa3" : undefined }]; }));
    // clues hängt nur vom Land ab
  }, [code, shown, region, progress]);
  const list = region ? clues.filter((c) => holdsIn(c, region)) : clues;
  const groups = Object.entries(t.regions.categories).map(([k, name]) => ({ k, name, items: list.filter((c) => c.category === k) })).filter((g) => g.items.length);
  const play = (mode: "learn" | "quiz") => go({ name: "region-play", code, mode, run: Date.now() });
  return (
    <main className="home">
      {layer ? <WorldMap layer={layer} paint={paint} focus="all" onPick={(r) => { setOpen(undefined); setRegion(r === region ? undefined : r); }} label={t.regions.mapLabel(country(code).name)} redraw={progress.settings.theme} /> : <div className="map" />}
      <section className="sheet" aria-label={country(code).name}>
        <div className="sheet-head">
          <h1 className="town">{country(code).name}</h1>
          <span className="percent" style={{ ["--c" as string]: bandColor(m.percent, m.learned) }}>{m.percent}%</span>
          <button type="button" className="icon-btn" aria-label={t.country.close} onClick={back}>×</button>
        </div>
        <p className="muted">{t.country.learned(m.learned, m.total)}{record ? ` · ${t.country.record}: ${record} ${t.country.points}` : ""}</p>
        <div className="dock-main">
          <button type="button" className="btn btn-main" onClick={() => play("learn")}>{t.country.learn}</button>
          <button type="button" className="btn btn-alt" onClick={() => play("quiz")}>{t.country.quiz}</button>
        </div>
        <LevelPicker />
        {region ? <div className="region-head"><h2>{t.regions.inRegion(home.regions.find((r) => r.code === region)!.name)}</h2><button type="button" className="link" onClick={() => setRegion(undefined)}>{t.regions.all}</button></div> : <p className="muted">{t.regions.tapHint}</p>}
        {!groups.length && <p>{t.regions.none}</p>}
        {groups.map((g) => (
          <section key={g.k} className="region-group"><h2>{g.name}</h2><ul>{g.items.map((c) => {
            const card = progress.cards[cardKey(code, c.id)], on = open === c.id;
            return (
              <li key={c.id}>
                <button type="button" aria-expanded={on} onClick={() => setOpen(on ? undefined : c.id)}><i style={{ background: bandColor(cardMastery(card, now) * 100, card ? 1 : 0) }} /><span>{c.title}{region && !c.regions.includes(region) && <small>{t.regions.sometimes}</small>}</span></button>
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
