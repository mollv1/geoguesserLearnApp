import { useMemo } from "react";
import { COUNTRIES } from "../data";
import { band } from "../engine/mastery";
import { t } from "../i18n";
import { allMastery, BAND_COLOR } from "../ui/colors";
import { LevelPicker } from "../ui/LevelPicker";
import { Page } from "../ui/Page";
import { useApp } from "../ui/state";

export function List() {
  const { progress, go } = useApp();
  const mastery = useMemo(() => allMastery(progress, new Date()), [progress]);
  const areas = (["europe", "asia", "africa", "north-america", "south-america", "oceania"] as const);
  return (
    <Page title={t.home.list}>
      <LevelPicker short />
      {areas.map((a) => (
        <section key={a}><h2>{t.continents[a]}</h2><ul className="rows">
          {COUNTRIES.filter((c) => c.continent === a).sort((x, y) => x.name.localeCompare(y.name, "de")).map((c) => {
            const m = mastery.get(c.code)!;
            return <li key={c.code}><button type="button" onClick={() => go({ name: "country", code: c.code }, true)}><i style={{ background: BAND_COLOR[band(m.percent, m.learned) as keyof typeof BAND_COLOR] }} /><span>{c.name}</span><b>{m.percent}%</b></button></li>;
          })}
        </ul></section>
      ))}
    </Page>
  );
}
