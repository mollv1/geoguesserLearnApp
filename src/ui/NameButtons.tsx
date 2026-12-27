/** Unsichtbar, nur für die Vorlesefunktion: Auf einer Karte kann sie keine Gebiete antippen. */
export function NameButtons({ items, pick }: { items: { code: string; name: string }[]; pick: (code: string) => void }) {
  return <div className="for-reader">{items.map((x) => <button key={x.code} type="button" tabIndex={-1} onClick={() => pick(x.code)}>{x.name}</button>)}</div>;
}
