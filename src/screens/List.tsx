import { useMemo, useState } from "react";
import { COUNTRIES, countriesIn } from "../data";
import { band } from "../engine/mastery";
import { t } from "../i18n";
import { allMastery, BAND_COLOR } from "../ui/colors";
import { LevelPicker } from "../ui/LevelPicker";
import { Page } from "../ui/Page";
import { useApp } from "../ui/state";
import { plain } from "../ui/plain";
import { saved } from "./Home";

/** Bleibt stehen, wenn man von einem Land zurück in die Liste kommt. */
let savedFind = "";

export function List() {
  const { progress, go } = useApp();
  const mastery = useMemo(() => allMastery(progress, new Date(), undefined, saved.area === "all" ? undefined : countriesIn(saved.area, progress.settings.partial)), [progress]);
  const [find, setFind] = useState(savedFind);
  savedFind = find;
  const hits = COUNTRIES.filter((c) => plain(c.name).includes(plain(find.trim())));
  const areas = (["europe", "asia", "africa", "north-america", "south-america", "oceania"] as const);
  return (
    <Page title={t.home.list}>
      <LevelPicker short />
      <input className="find" type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder={t.regions.search} aria-label={t.regions.search} />
      {!hits.length && <p>{t.regions.noCountry}</p>}
      {areas.filter((a) => hits.some((c) => c.continent === a)).map((a) => (
        <section key={a}><h2>{t.continents[a]}</h2><ul className="rows">
          {hits.filter((c) => c.continent === a).sort((x, y) => x.name.localeCompare(y.name, "de")).map((c) => {
            const m = mastery.get(c.code)!;
            return <li key={c.code}><button type="button" onClick={() => go({ name: "country", code: c.code })}><i style={{ background: BAND_COLOR[band(m.percent, m.learned) as keyof typeof BAND_COLOR] }} /><span>{c.name}</span><b>{m.percent}%</b></button></li>;
          })}
        </ul></section>
      ))}
    </Page>
  );
}
