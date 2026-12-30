import { geoMercator, geoPath } from "d3-geo";
import { select } from "d3-selection";
import "d3-transition";
import { zoom, zoomIdentity, type ZoomTransform } from "d3-zoom";
import { useEffect, useMemo, useRef } from "react";
import type { Continent } from "../../content/types";
import { COUNTRIES, SHAPES } from "../data";
import { t } from "../i18n";
import { distanceTo, pickTarget, type Point, type Target } from "./hit";

export type Paint = { fill: string; alpha?: number; label?: string; /** Name des angetippten Gebiets, auf jeder Zoomstufe sichtbar. */ name?: string; ring?: string; /** Zur Wahl: kleine Gebiete bekommen immer einen Punkt zum Antippen. */ pin?: boolean };
/** Farben einer Kartenfrage: steht zur Wahl, gewählt, steht nicht zur Wahl. */
export const CHOICE: Paint = { fill: "#6f9fd0" }, PIN: Paint = { ...CHOICE, pin: true }, PICKED: Paint = { fill: "#ffc81f", ring: "#0a4fa3", pin: true }, OFF: Paint = { fill: "#a9b2b3", alpha: 0.35 };
type Props = {
  paint: Map<string, Paint>;
  /** «all», ein Kontinent, ein Code oder `showing(…)`. */
  focus?: Continent | "all" | string;
  onPick?: (code: string) => void;
  label: string;
  redraw?: unknown;
  /** Statt der Länder die Regionen eines Landes, mit den Nachbarn als Hintergrund. */
  layer?: Layer;
  /** Orte als Punkt mit Namen. */
  marks?: Mark[];
};
export type Mark = { at: [number, number]; name?: string };

const SIZE = 1000;
const projection = geoMercator().scale(SIZE / (2 * Math.PI)).translate([SIZE / 2, SIZE / 2]);
const toPath = geoPath(projection);
export type Shape = { code: string; polys: number[][][][]; path: Path2D; area: number; box: [[number, number], [number, number]]; main: [[number, number], [number, number]] };

type Box = [number, number, number, number];
type Layer = { shapes: Shape[]; points: Map<string, [number, number]>; back: Shape[]; /** Ausschnitt für «ganzes Land». */ view: Box };

/** Alle Flächen werden einmal projiziert. Beim Verschieben und Zoomen ändert sich nur die Transformation. */
const project = (polygons: Record<string, number[][][][]>): Shape[] =>
  Object.entries(polygons).map(([code, polys]) => {
    const geo = { type: "MultiPolygon" as const, coordinates: polys };
    const box = toPath.bounds(geo);
    let main = box, area = 0;
    for (const p of polys) { const one = { type: "Polygon" as const, coordinates: p }, a = Math.abs(toPath.area(one)); if (a > area) { area = a; main = toPath.bounds(one); } }
    return { code, polys, path: new Path2D(toPath(geo) ?? ""), area, box, main };
  });
const ringCache = new WeakMap<Shape, Point[][]>();
/** Umrisse als Punkte, erst beim ersten Antippen berechnet. */
const rings = (s: Shape): Point[][] => { let r = ringCache.get(s); if (!r) { r = s.polys.flatMap((p) => p.map((ring) => ring.map((q) => projection(q as Point) as Point))); ringCache.set(s, r); } return r; };
let cached: Shape[] | undefined;
const shapes = () => (cached ??= project(SHAPES));
/** Seen, der grösste zuerst. Sie werden nachgeladen und sind nur Bild: Antippen trifft das Gebiet darunter. */
let lakes: Shape[] = [];
const lakesReady = import("../../content/lakes.json").then((m) => { lakes = project(Object.fromEntries((m.default as number[][][][]).map((p, i) => [`l${i}`, [p]]))); });

/** Karte der Regionen eines Landes. view: [West, Nord, Ost, Süd], falls das ganze Land zu klein erscheinen würde. */
export function regionLayer(country: string, polygons: Record<string, number[][][][]>, centers: { code: string; center: [number, number] }[], view?: Box): Layer {
  const own = project(polygons), back = shapes().filter((s) => s.code !== country);
  const a = view && projection([view[0], view[1]])!, b = view && projection([view[2], view[3]])!;
  const box: Box = a && b ? [a[0], a[1], b[0], b[1]] : [Math.min(...own.map((s) => s.box[0][0])), Math.min(...own.map((s) => s.box[0][1])), Math.max(...own.map((s) => s.box[1][0])), Math.max(...own.map((s) => s.box[1][1]))];
  return { shapes: own, back, view: box, points: new Map(centers.map((c) => [c.code, projection(c.center) as [number, number]])) };
}
/** Ausschnitt, in dem alle diese Gebiete Platz haben. Bei Regionen ist mindestens das ganze Land zu sehen. */
export const showing = (codes: string[]) => `+${codes.join("+")}`;
const TOP = projection([0, 78])![1], BOTTOM = projection([0, -57])![1];
const countryPoints = new Map(COUNTRIES.map((c) => [c.code, projection(c.center) as [number, number]]));
const VIEWS: Record<Continent, [number, number, number, number]> = {
  europe: [-24, 66, 42, 35], asia: [32, 53, 146, -9], africa: [-19, 37, 52, -35], "north-america": [-128, 58, -58, 7], "south-america": [-83, 13, -34, -55], oceania: [112, -4, 180, -48],
};

export function WorldMap({ paint, focus = "all", onPick, label, redraw, layer, marks }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const api = useRef<{ draw: () => void; fly: (f: string, animate: boolean) => void; by: (k: number) => void }>(null);
  const latest = useRef({ paint, onPick, marks });
  latest.current = { paint, onPick, marks };
  const all = useMemo(() => layer?.shapes ?? shapes(), [layer]);

  useEffect(() => {
    const canvas = ref.current!, ctx = canvas.getContext("2d")!;
    let w = 0, h = 0, dpr = 1, tf: ZoomTransform = zoomIdentity, frame = 0, minK = 1;
    const points = layer?.points ?? countryPoints;
    const shapeOf = new Map(all.map((s) => [s.code, s]));
    /** Kleine Länder bekommen einen Punkt, solange ihre Fläche zu klein zum Antippen ist. */
    const isDot = (code: string) => { const s = shapeOf.get(code); return !s || Math.sqrt(s.area) * tf.k < 9; };
    const isPin = (code: string) => !!latest.current.paint.get(code)?.pin && (shapeOf.get(code) ? Math.sqrt(shapeOf.get(code)!.area) * tf.k < 16 : true);

    const paintNow = () => {
      frame = 0;
      const css = getComputedStyle(canvas), v = (n: string) => css.getPropertyValue(n).trim();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = v("--sea"); ctx.fillRect(0, 0, w, h);
      ctx.setTransform(dpr * tf.k, 0, 0, dpr * tf.k, dpr * tf.x, dpr * tf.y);
      const x0 = -tf.x / tf.k, y0 = -tf.y / tf.k, x1 = x0 + w / tf.k, y1 = y0 + h / tf.k;
      const seen = all.filter((s) => s.box[1][0] > x0 && s.box[0][0] < x1 && s.box[1][1] > y0 && s.box[0][1] < y1);
      if (layer) { ctx.globalAlpha = 0.75; ctx.fillStyle = v("--land-off"); for (const s of layer.back) if (s.box[1][0] > x0 && s.box[0][0] < x1 && s.box[1][1] > y0 && s.box[0][1] < y1) ctx.fill(s.path); ctx.globalAlpha = 1; }
      ctx.lineJoin = "round"; ctx.strokeStyle = v("--border"); ctx.lineWidth = 0.7 / tf.k;
      for (const s of seen) {
        const p = latest.current.paint.get(s.code);
        ctx.fillStyle = v("--land-off"); ctx.fill(s.path);
        if (p) { ctx.globalAlpha = p.alpha ?? 1; ctx.fillStyle = p.fill; ctx.fill(s.path); ctx.globalAlpha = 1; }
        ctx.stroke(s.path);
      }
      ctx.fillStyle = v("--sea"); ctx.strokeStyle = v("--shore"); ctx.lineWidth = 0.8 / tf.k;
      for (const s of lakes) if (Math.sqrt(s.area) * tf.k > 2.5 && s.box[1][0] > x0 && s.box[0][0] < x1 && s.box[1][1] > y0 && s.box[0][1] < y1) { ctx.fill(s.path); ctx.stroke(s.path); }
      for (const s of seen) { const p = latest.current.paint.get(s.code); if (p?.ring) { ctx.strokeStyle = p.ring; ctx.lineWidth = 3 / tf.k; ctx.stroke(s.path); } }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const ink = v("--ink");
      for (const [code, [px, py]] of points) {
        const p = latest.current.paint.get(code);
        if (!p || p === OFF) continue;
        const x = px * tf.k + tf.x, y = py * tf.k + tf.y;
        if (x < -20 || y < -20 || x > w + 20 || y > h + 20) continue;
        const pin = isPin(code), dot = pin || isDot(code);
        if (dot && (pin || tf.k > minK * 1.8 || p.ring)) {
          ctx.beginPath(); ctx.arc(x, y, p.ring ? 8 : pin ? 7 : 5.5, 0, 7); ctx.fillStyle = v("--land-off"); ctx.fill();
          ctx.globalAlpha = p.alpha ?? 1; ctx.fillStyle = p.fill; ctx.fill(); ctx.globalAlpha = 1;
          ctx.strokeStyle = p.ring ?? ink; ctx.lineWidth = p.ring ? 3 : 1.2; ctx.stroke();
        }
        if (p.label) {
          const s = shapeOf.get(code), wide = s ? (s.main[1][0] - s.main[0][0]) * tf.k : 0;
          if (wide > 30 || (dot && tf.k > minK * 5)) {
            const [cx, cy] = s && !dot ? [((s.main[0][0] + s.main[1][0]) / 2) * tf.k + tf.x, ((s.main[0][1] + s.main[1][1]) / 2) * tf.k + tf.y] : [x, y - 13];
            ctx.font = "700 12px 'Overpass Variable', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.lineWidth = 3; ctx.strokeStyle = v("--paper"); ctx.strokeText(p.label, cx, cy); ctx.fillStyle = ink; ctx.fillText(p.label, cx, cy);
          }
        }
      }
      for (const [code, [px, py]] of points) {
        const name = latest.current.paint.get(code)?.name;
        if (!name) continue;
        const [[l, o], [r, u]] = shapeOf.get(code)?.main ?? [[px, py], [px, py]];
        const x0 = l * tf.k + tf.x, x1 = r * tf.k + tf.x, y0 = o * tf.k + tf.y, y1 = u * tf.k + tf.y;
        if (x1 < 0 || y1 < 0 || x0 > w || y0 > h) continue;
        ctx.font = "700 14px 'Overpass Variable', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        const half = ctx.measureText(name).width / 2 + 4, inside = x1 - x0 > half * 2 && y1 - y0 > 24;
        // Passt der Name nicht ins Gebiet, steht er darüber, am oberen Rand darunter.
        const cy = inside ? (y0 + y1) / 2 : Math.min(y0, y1 - 16) > 24 ? Math.min(y0, y1 - 16) - 10 : Math.max(y1, y0 + 16) + 12;
        const cx = Math.min(w - half, Math.max(half, (x0 + x1) / 2)), at = Math.min(h - 12, Math.max(12, cy));
        ctx.lineWidth = 4; ctx.strokeStyle = v("--paper"); ctx.strokeText(name, cx, at); ctx.fillStyle = ink; ctx.fillText(name, cx, at);
      }
      for (const m of latest.current.marks ?? []) {
        const [px, py] = projection(m.at)!, x = px * tf.k + tf.x, y = py * tf.k + tf.y;
        ctx.beginPath(); ctx.arc(x, y, m.name ? 6 : 3.5, 0, 7); ctx.fillStyle = m.name ? "#c92a2a" : ink; ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = m.name ? 2.5 : 1.2; ctx.stroke();
        if (!m.name) continue;
        ctx.font = "700 14px 'Overpass Variable', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        const half = ctx.measureText(m.name).width / 2 + 4, cx = Math.min(w - half, Math.max(half, x)), cy = y < 30 ? y + 18 : y - 16;
        ctx.lineWidth = 4; ctx.strokeStyle = v("--paper"); ctx.strokeText(m.name, cx, cy); ctx.fillStyle = ink; ctx.fillText(m.name, cx, cy);
      }
    };
    const draw = () => { frame ||= requestAnimationFrame(paintNow); };
    const z = zoom<HTMLCanvasElement, unknown>().clickDistance(6).on("start", (e: { sourceEvent: unknown }) => { if (e.sourceEvent) shown = null; }).on("zoom", (e: { transform: ZoomTransform }) => { tf = e.transform; draw(); });
    const sel = select(canvas).call(z).on("dblclick.zoom", null);

    const fit = (x0: number, y0: number, x1: number, y1: number, pad = 0.94) => {
      const k = Math.max(minK, Math.min((w * pad) / (x1 - x0), (h * pad) / (y1 - y0), minK * (layer ? 400 : 60)));
      return zoomIdentity.translate(w / 2 - (k * (x0 + x1)) / 2, h / 2 - (k * (y0 + y1)) / 2).scale(k);
    };
    const target = (f: string): ZoomTransform => {
      if (f === "all") return layer ? fit(...layer.view) : fit(0, TOP, SIZE, BOTTOM, 1);
      if (f.startsWith("+")) {
        const boxes = f.slice(1).split("+").flatMap((c) => [...(shapeOf.get(c)?.main ?? []), ...(points.has(c) ? [points.get(c)!] : [])]);
        if (!boxes.length) return target("all");
        const pad = layer ? 0 : 8, xs = boxes.map((b) => b[0]), ys = boxes.map((b) => b[1]), [x0, y0, x1, y1] = layer?.view ?? [Infinity, Infinity, -Infinity, -Infinity];
        if (layer) {
          // Liegen die Gebiete so dicht, dass man sie nicht einzeln antippen kann, zeigt die Karte nur ihre Umgebung.
          const at = f.slice(1).split("+").flatMap((c) => (points.has(c) ? [points.get(c)!] : [])), k = fit(...layer.view).k;
          if (at.some((a, i) => at.some((b, j) => j > i && (a[0] !== b[0] || a[1] !== b[1]) && Math.hypot(a[0] - b[0], a[1] - b[1]) * k < 26))) {
            const l = Math.min(...xs), r = Math.max(...xs), o = Math.min(...ys), u = Math.max(...ys), mx = Math.max((r - l) * 0.35, ((x1 - x0) * 0.18 - (r - l)) / 2), my = Math.max((u - o) * 0.35, ((y1 - y0) * 0.18 - (u - o)) / 2);
            return fit(l - mx, o - my, r + mx, u + my);
          }
        }
        return fit(Math.min(x0, ...xs) - pad, Math.min(y0, ...ys) - pad, Math.max(x1, ...xs) + pad, Math.max(y1, ...ys) + pad);
      }
      if (f in VIEWS) { const [a, b, c, d] = VIEWS[f as Continent], p = projection([a, b])!, q = projection([c, d])!; return fit(p[0], p[1], q[0], q[1], 1); }
      const s = shapeOf.get(f), p = points.get(f);
      if (s && Math.sqrt(s.area) > 1.5) { const mx = (s.main[1][0] - s.main[0][0]) * 0.9 + 6, my = (s.main[1][1] - s.main[0][1]) * 0.9 + 6; return fit(s.main[0][0] - mx, s.main[0][1] - my, s.main[1][0] + mx, s.main[1][1] + my); }
      return p ? fit(p[0] - 9, p[1] - 9, p[0] + 9, p[1] + 9) : target("all");
    };
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    /** Ausschnitt, den die App gewählt hat. Verschiebt oder zoomt man selbst, bleibt die eigene Ansicht. */
    let shown: string | null = null;
    const fly = (f: string, animate: boolean) => {
      if (!animate || calm.matches) { shown = f; sel.interrupt().call(z.transform, target(f)); return; }
      shown = f;
      sel.transition().duration(450).call(z.transform, target(f));
    };

    let first = true;
    const resize = new ResizeObserver(() => {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const mid = first ? null : tf.invert([w / 2, h / 2]);
      w = r.width; h = r.height; dpr = Math.min(3, devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      minK = Math.min(w / SIZE, h / (BOTTOM - TOP));
      z.scaleExtent([minK, minK * (layer ? 600 : 80)]).translateExtent([[-60, TOP - 40], [SIZE + 60, BOTTOM + 40]]);
      if (mid && shown) fly(shown, false); else if (mid) sel.call(z.translateTo, mid[0], mid[1]); else { first = false; fly(focusRef.current, false); }
      paintNow();
    });
    resize.observe(canvas);

    /** Wählbar ist, was eine Farbe hat und nicht ausgegraut ist. Ein Tipp knapp daneben trifft das nächste wählbare Gebiet. */
    const hit = (mx: number, my: number): string | null => {
      const { paint } = latest.current, entries = [...paint], narrowed = entries.some(([, p]) => p === OFF), asking = narrowed || entries.some(([, p]) => p === CHOICE);
      const reach = narrowed ? 90 : asking ? 40 : 24;
      if (!asking) {
        // Beim Stöbern bleibt ein Land ohne Merkmale stumm, statt den Nachbarn zu öffnen.
        const [x, y] = tf.invert([mx, my]), under = all.find((s) => x >= s.box[0][0] && x <= s.box[1][0] && y >= s.box[0][1] && y <= s.box[1][1] && distanceTo([x, y], rings(s)) === 0);
        if (under && !paint.has(under.code)) return null;
      }
      const targets: Target[] = [];
      for (const [code, p] of entries) {
        if (p === OFF) continue;
        const s = shapeOf.get(code), at = points.get(code), dot: Point | undefined = at && (isPin(code) || (tf.k > minK * 1.8 && isDot(code))) ? [at[0] * tf.k + tf.x, at[1] * tf.k + tf.y] : undefined;
        const near = s && s.box[0][0] * tf.k + tf.x < mx + reach && s.box[1][0] * tf.k + tf.x > mx - reach && s.box[0][1] * tf.k + tf.y < my + reach && s.box[1][1] * tf.k + tf.y > my - reach;
        if (dot || near) targets.push({ code, dot, rings: near ? rings(s).map((ring) => ring.map(([x, y]): Point => [x * tf.k + tf.x, y * tf.k + tf.y])) : [] });
      }
      return pickTarget([mx, my], targets, reach);
    };
    // Eigene Erkennung statt «click»: Der Browser verwirft den Klick, sobald der Finger beim Tippen leicht wackelt.
    let tap: { id: number; x: number; y: number; at: number } | null = null;
    const fingers = new Set<number>();
    const down = (e: PointerEvent) => { if (e.isPrimary) fingers.clear(); fingers.add(e.pointerId); tap = fingers.size === 1 && e.button === 0 ? { id: e.pointerId, x: e.clientX, y: e.clientY, at: e.timeStamp } : null; };
    const up = (e: PointerEvent) => {
      if (!fingers.delete(e.pointerId)) return;
      const t0 = tap; tap = null;
      if (e.type !== "pointerup" || !t0 || t0.id !== e.pointerId || e.timeStamp - t0.at > 700 || Math.hypot(e.clientX - t0.x, e.clientY - t0.y) > 12) return;
      const r = canvas.getBoundingClientRect(), x = t0.x - r.left, y = t0.y - r.top;
      // Kurz warten, sonst trifft der Klick des Browsers einen Knopf, der eben erst erscheint.
      setTimeout(() => { const c = hit(x, y); if (c) latest.current.onPick?.(c); }, 20);
    };
    canvas.addEventListener("pointerdown", down); addEventListener("pointerup", up); addEventListener("pointercancel", up);
    api.current = { draw, fly, by: (k) => { shown = null; if (calm.matches) sel.call(z.scaleBy, k); else sel.transition().duration(200).call(z.scaleBy, k); } };
    void document.fonts?.ready.then(draw);
    void lakesReady.then(draw);
    return () => { resize.disconnect(); cancelAnimationFrame(frame); canvas.removeEventListener("pointerdown", down); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); sel.on(".zoom", null); };
  }, [all, layer]);

  const focusRef = useRef<string>(focus);
  const mounted = useRef(false);
  useEffect(() => { focusRef.current = focus; if (mounted.current) api.current?.fly(focus, true); mounted.current = true; }, [focus]);
  useEffect(() => { api.current?.draw(); }, [paint, redraw, marks]);

  return (
    <div className="map">
      <canvas ref={ref} role="img" aria-label={label} />
      <div className="map-zoom">
        <button type="button" onClick={() => api.current?.by(1.8)} aria-label={t.home.zoomIn}>+</button>
        <button type="button" onClick={() => api.current?.by(1 / 1.8)} aria-label={t.home.zoomOut}>−</button>
      </div>
    </div>
  );
}
