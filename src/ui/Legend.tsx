import { t } from "../i18n";
import { BAND_COLOR, EMPTY } from "./colors";

/** Was die Farben des Lernfortschritts bedeuten. empty: Auf der Karte gibt es Gebiete, zu denen nichts zu lernen ist. */
export function Legend({ empty }: { empty?: boolean }) {
  const items: [string, string][] = Object.values(BAND_COLOR).map((c, i) => [c, t.home.legend[i]]);
  if (empty) items.push([EMPTY, t.regions.empty]);
  return <Swatches items={items} label={t.home.legendLabel} />;
}

export function Swatches({ items, label }: { items: [string, string][]; label: string }) {
  return <div className="legend" role="group" aria-label={label}>{items.map(([c, name]) => <span key={c}><i style={{ background: c }} />{name}</span>)}</div>;
}
