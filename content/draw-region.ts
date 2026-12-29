/** Eigene Zeichnungen für Merkmale von Regionen, zu denen es kein gutes freies Foto gibt. Schlüssel: Merkmal ohne «region:». */
import { C, drawBollard, drawPole, drawStop } from "./draw";

export const { INK, SIGN_RED: RED, WHITE } = C;
export const SKY = "#c9dfea", GRASS = "#8fab63", LEAF = "#4f7d3a", DARK = "#2f5530", BARK = "#7a5a3d", CONCRETE = "#b4b2a9", STEEL = "#5d666a";
export const file = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">${body}</svg>`;
export const n = (x: number) => +x.toFixed(1);
/** Gleichmässig verteilte, aber unregelmässig wirkende Zahl zwischen 0 und 1. Immer gleich, damit sich die Dateien nicht ändern. */
export const mix = (i: number) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
export const times = (k: number, f: (i: number) => string) => Array.from({ length: k }, (_, i) => f(i)).join("");
export const rect = (x: number, y: number, w: number, h: number, fill: string, more = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${more}/>`;
export const path = (d: string, fill: string, more = "") => `<path d="${d}" fill="${fill}" ${more}/>`;
export const line = (d: string, color: string, w: number, more = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" ${more}/>`;
export const dot = (x: number, y: number, r: number, fill: string, more = "") => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${more}/>`;
export const oval = (x: number, y: number, rx: number, ry: number, fill: string, more = "") => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${more}/>`;

/* ---------- Landschaft ---------- */
const HORIZON = 140;
type Land = { ground?: string; verge?: string; far?: string; road?: string | false; sky?: string };
/** Himmel, Hintergrund, Boden und eine Strasse nach hinten. Danach kommt, was das Merkmal ausmacht. */
export const land = (o: Land, body: string) => file(
  rect(0, 0, 400, 300, o.sky ?? SKY) + (o.far ?? "") + rect(0, HORIZON, 400, 160, o.ground ?? GRASS)
  + (o.road === false ? "" : (o.verge ? path("M196,140H206L352,300H48Z", o.verge) : "") + path("M198,140H204L300,300H100Z", o.road ?? "#6b7175") + line("M201,150V158M201,168V180M201,194V212M201,232V260M201,284V300", "#f1f1ea", 3)) + body);
export const hills = (color: string, h = 40, y = HORIZON) => path(`M0,${y}V${y - h * 0.5}Q50,${y - h * 1.1} 110,${y - h * 0.6}T230,${y - h * 0.7}T330,${y - h * 0.8}T400,${y - h * 0.4}V${y}Z`, color);
export const peaks = (color: string, snow?: string) => {
  const p: [number, number, number][] = [[40, 70, 70], [118, 44, 84], [214, 62, 78], [300, 36, 92], [380, 66, 66]];
  return p.map(([x, y, w]) => path(`M${x - w},140L${x},${y}L${x + w},140Z`, color) + (snow ? path(`M${x},${y}L${n(x + w * 0.27)},${n(y + (140 - y) * 0.27)}L${x + 5},${n(y + (140 - y) * 0.2)}L${x - 6},${n(y + (140 - y) * 0.3)}L${n(x - w * 0.24)},${n(y + (140 - y) * 0.24)}Z`, snow) : "")).join("");
};
export const sea = rect(0, 118, 400, 22, "#4f94b5");
/** Beide Strassenseiten von hinten nach vorne füllen: x und y am Boden, s als Grösse von 0 bis 1. */
export const rows = (f: (x: number, y: number, s: number, i: number) => string, cols = 4, depth = 6) => {
  let b = "", k = 0;
  for (let d = 0; d < depth; d++) {
    const t = ((d + 0.6) / depth) ** 1.7, y = HORIZON + 6 + t * 150, half = 12 + t * 106, gap = 26 + t * 62;
    for (let c = cols + 2; c >= 0; c--) for (const side of [-1, 1]) { const x = 201 + side * (half + (c + 0.45) * gap); if (x > -50 && x < 450) b += f(x, y, 0.22 + t * 0.78, k++); }
  }
  return b;
};
/** Ackerfurchen, die zum Horizont laufen. */
export const furrows = (color: string, w = 5) => times(26, (i) => { const x = (i - 12.5) * 60; return Math.abs(x) < 130 ? "" : path(`M${n(201 + x * 0.09)},141L${n(201 + x - w)},300H${n(201 + x + w)}Z`, color); });

/* ---------- Pflanzen: x, Boden y, Höhe h ---------- */
export const bush = (x: number, y: number, r: number, color: string, more = "") => oval(x, y - r * 0.6, r, r * 0.75, color) + oval(x - r * 0.3, y - r * 0.85, r * 0.5, r * 0.4, "#fff", 'opacity=".1"') + more;
export const tree = (x: number, y: number, h: number, color = LEAF, more = "") => rect(x - h * 0.04, y - h * 0.45, h * 0.08, h * 0.45, BARK) + oval(x, y - h * 0.66, h * 0.34, h * 0.32, color) + oval(x - h * 0.1, y - h * 0.76, h * 0.16, h * 0.13, "#fff", 'opacity=".12"') + more;
export const pine = (x: number, y: number, h: number, color = DARK) => rect(x - h * 0.025, y - h * 0.3, h * 0.05, h * 0.3, BARK) + [0, 1, 2].map((i) => path(`M${n(x)},${n(y - h + i * h * 0.2)}L${n(x + h * (0.13 + i * 0.05))},${n(y - h * 0.62 + i * h * 0.22)}H${n(x - h * (0.13 + i * 0.05))}Z`, color)).join("");
export const poplar = (x: number, y: number, h: number, color = "#6f9440") => rect(x - h * 0.02, y - h * 0.14, h * 0.04, h * 0.14, BARK) + oval(x, y - h * 0.55, h * 0.1, h * 0.45, color);
export const palm = (x: number, y: number, h: number) => line(`M${n(x)},${n(y)}Q${n(x + h * 0.06)},${n(y - h * 0.4)} ${n(x)},${n(y - h * 0.78)}`, "#8a7150", n(h * 0.055)) + times(8, (i) => { const a = -Math.PI * (0.02 + i * 0.137), r = h * 0.36, ex = x + Math.cos(a) * r, ey = y - h * 0.78 + Math.sin(a) * r * 0.5 + r * 0.32; return line(`M${n(x)},${n(y - h * 0.78)}Q${n(x + Math.cos(a) * r * 0.6)},${n(y - h * 0.86 + Math.sin(a) * r * 0.75)} ${n(ex)},${n(ey)}`, LEAF, n(h * 0.045), 'stroke-linecap="round"'); });
export const fanPalm = (x: number, y: number, h: number) => line(`M${n(x)},${n(y)}V${n(y - h * 0.75)}`, "#85745a", n(h * 0.05)) + times(13, (i) => { const a = (i / 13) * Math.PI * 2, r = h * 0.2; return line(`M${n(x)},${n(y - h * 0.8)}l${n(Math.cos(a) * r)},${n(Math.sin(a) * r)}`, "#5f8447", n(h * 0.04), 'stroke-linecap="round"'); });
/** Araukarie: nackter Stamm, Äste nur oben, wie ein Kerzenständer. */
const araucaria = (x: number, y: number, h: number) => rect(x - h * 0.025, y - h * 0.95, h * 0.05, h * 0.95, BARK) + [0, 1, 2].map((i) => line(`M${n(x - h * (0.36 - i * 0.07))},${n(y - h * (0.8 + i * 0.07))}Q${n(x)},${n(y - h * (0.6 + i * 0.09))} ${n(x + h * (0.36 - i * 0.07))},${n(y - h * (0.8 + i * 0.07))}`, DARK, n(h * 0.045), 'stroke-linecap="round"') + [-1, 1].map((s) => oval(x + s * h * (0.36 - i * 0.07), y - h * (0.82 + i * 0.07), h * 0.07, h * 0.035, DARK)).join("")).join("");
export const cactus = (x: number, y: number, h: number, arms = 2) => { const w = h * 0.13, c = "#5d8250"; const col = (cx: number, top: number, bottom: number) => rect(cx - w / 2, top, w, bottom - top, c, `rx="${n(w / 2)}"`) + line(`M${n(cx)},${n(top + w * 0.5)}V${n(bottom)}`, "#3f6138", n(w * 0.12)); return times(arms, (i) => { const s = i % 2 ? 1 : -1, ax = x + s * h * (0.17 + (i > 1 ? 0.14 : 0)), jy = y - h * (0.22 + 0.06 * i); return line(`M${n(x)},${n(jy)}H${n(ax)}`, c, n(w)) + col(ax, y - h * (0.78 - 0.07 * i), jy + w / 2); }) + col(x, y - h, y); };
export const cane = (x: number, y: number, h: number) => times(5, (i) => { const dx = (i - 2) * h * 0.11; return line(`M${n(x + dx)},${n(y)}V${n(y - h * 0.7)}`, "#a3a45a", n(h * 0.04)) + line(`M${n(x + dx)},${n(y - h * 0.55)}q${n(h * 0.06)},${n(-h * 0.4)} ${n(h * 0.24)},${n(-h * 0.3)}M${n(x + dx)},${n(y - h * 0.5)}q${n(-h * 0.05)},${n(-h * 0.45)} ${n(-h * 0.22)},${n(-h * 0.36)}M${n(x + dx)},${n(y - h * 0.6)}v${n(-h * 0.38)}`, "#7c9f45", n(h * 0.035)); });
export const fruit = (color: string, size = 0.045) => (x: number, y: number, h: number, leaf = "#3f6d35") => tree(x, y, h, leaf, times(9, (i) => dot(x + (mix(i + x) - 0.5) * h * 0.5, y - h * (0.5 + mix(i * 3 + x) * 0.34), h * size, color)));
const teaRow = (shade: string, light: string) => times(9, (i) => { const y = 156 + i * i * 1.9; return `<g>${line(`M-10,${n(y + 6)}Q90,${n(y - 8)} 190,${n(y + 4)}`, shade, n(9 + i * 2.6), 'stroke-linecap="round"')}${line(`M-10,${n(y + 2)}Q90,${n(y - 12)} 190,${n(y)}`, light, n(4 + i * 1.2), 'stroke-linecap="round"')}</g>`; });
export const vines = rows((x, y, s) => rect(x - 1.5 * s, y - 40 * s, 3 * s, 40 * s, "#7d6a4d") + oval(x, y - 32 * s, 24 * s, 13 * s, "#6b9a3f"));
export const terrace = (shade: string, light: string, base: string) => path("M0,300V60Q90,30 180,96Q240,136 400,150V300Z", base) + times(9, (i) => line(`M-6,${84 + i * 25}Q90,${52 + i * 25} ${186 + i * 8},${118 + i * 21}T410,${166 + i * 18}`, shade, 13) + line(`M-6,${80 + i * 25}Q90,${48 + i * 25} ${186 + i * 8},${114 + i * 21}T410,${162 + i * 18}`, light, 6));

/* ---------- Häuser und Dinge ---------- */
export const house = (x: number, y: number, w: number, wall: string, roof: string, h = 0.5) => rect(x, y - w * h, w, w * h, wall) + path(`M${n(x - w * 0.08)},${n(y - w * h)}L${n(x + w * 0.22)},${n(y - w * (h + 0.32))}H${n(x + w * 0.78)}L${n(x + w * 1.08)},${n(y - w * h)}Z`, roof) + rect(x + w * 0.14, y - w * h * 0.7, w * 0.2, w * h * 0.34, "#52636b") + rect(x + w * 0.62, y - w * h * 0.7, w * 0.2, w * h * 0.7, "#5b4634");
const ground = (color = "#a9b79b") => rect(0, 0, 400, 300, "#d3e0e6") + rect(0, 250, 400, 50, color);
/** Nahaufnahme eines Masts, damit man die Plakette lesen kann. */
export const closePole = (body: string, color = CONCRETE) => file(rect(0, 0, 400, 300, "#d3e0e6") + rect(0, 220, 400, 80, "#a9b79b") + rect(118, -6, 164, 312, color, 'stroke="#4a4f50" stroke-width="3"') + rect(240, 0, 40, 300, "#000", 'opacity=".08"') + body);
export const text = (t: string, x: number, y: number, size: number, more = "") => `<text x="${x}" y="${y}" font-family="'Noto Sans JP','Hiragino Sans',sans-serif" font-weight="700" font-size="${size}" text-anchor="middle" fill="${INK}" ${more}>${t}</text>`;
export const plate = (x: number, y: number, w: number, h: number, fill: string, body: string, r = 4) => rect(x, y, w, h, fill, `rx="${r}" stroke="#4a4f50" stroke-width="2.5"`) + body;
const top = (body: string) => file(rect(0, 0, 400, 300, "#d3e0e6") + rect(186, 110, 28, 196, CONCRETE, 'stroke="#4a4f50" stroke-width="2.5"') + rect(96, 190, 208, 12, STEEL) + [112, 160, 240, 288].map((x) => rect(x - 6, 168, 12, 22, "#f0efe8", 'rx="4" stroke="#6b7478" stroke-width="1.5"')).join("") + line("M0,176H400", "#2b3236", 2) + body);
const guy = (body: string) => file(ground() + rect(108, 0, 34, 262, CONCRETE, 'stroke="#4a4f50" stroke-width="2.5"') + line("M142,20L330,268", "#4a4f50", 3) + body);
const GUY = "M232,139L320,255";
/** Mast mit gewöhnlichem Querarm. */
const pole = (body: string, color = CONCRETE, w = 26) => file(ground() + line("M0,58Q200,40 400,58", "#2b3236", 1.6) + path(`M${200 - w / 2},20L${200 - w * 0.7},276H${200 + w * 0.7}L${200 + w / 2},20Z`, color, 'stroke="#4a4f50" stroke-width="2"') + body);
const arm = (y = 44, half = 66) => rect(200 - half, y, half * 2, 8, STEEL) + [-half + 6, 0, half - 6].map((x) => rect(196 + x, y - 15, 8, 15, "#7b4a35", 'rx="3"')).join("");
export const shield = (body: string) => file(rect(0, 0, 400, 300, SKY) + rect(0, 262, 400, 38, GRASS) + rect(194, 200, 12, 80, "#8b9498") + body);
export const num = (t: string, y = 176, size = 84, fill = INK) => `<text x="200" y="${y}" font-family="Overpass,'Noto Sans',sans-serif" font-weight="800" font-size="${size}" text-anchor="middle" fill="${fill}">${t}</text>`;
const interstate = (t: string) => shield(path("M112,64Q156,78 200,52Q244,78 288,64Q312,118 294,164Q272,214 200,240Q128,214 106,164Q88,118 112,64Z", WHITE, 'stroke="#8b9498" stroke-width="2"') + path("M118,72Q158,84 200,60Q242,84 282,72Q290,92 292,104H108Q110,92 118,72Z", RED) + path("M107,112H293Q298,150 284,168Q262,208 200,232Q138,208 116,168Q102,150 107,112Z", "#1c4f9c") + num(t, 192, 82, WHITE));
const autorickshaw = (body: string, roof: string) => file(rect(0, 0, 400, 300, "#d8dedb") + rect(0, 222, 400, 78, "#8c9296") + path("M84,214V150Q88,140 104,138H128L150,84H296Q312,86 314,104V214Z", body, 'stroke="#39444a" stroke-width="3"') + path("M136,112L150,78Q154,70 166,70H290Q314,72 316,96V112Z", roof, 'stroke="#39444a" stroke-width="3"') + path("M134,142L146,116H186V142Z", "#a9c3cc") + rect(200, 118, 74, 62, "#30383b") + rect(206, 152, 62, 28, "#5b4634") + dot(96, 162, 9, "#f7f2d0", 'stroke="#39444a" stroke-width="2"') + [116, 284].map((x) => dot(x, 220, 23, "#22282b") + dot(x, 220, 10, "#aeb5b8")).join(""));
const car = (rightHand: boolean) => file(rect(0, 0, 400, 300, "#cfdadd") + rect(0, 236, 400, 64, "#8c9296") + path("M92,232V150L128,76Q132,68 142,68H258Q268,68 272,76L308,150V232Z", "#e6e9ea", 'stroke="#39444a" stroke-width="3"') + path("M118,140L140,84H260L282,140Z", "#7f9aa5") + line(rightHand ? "M134,132a20,15 0 0 1 40,0" : "M226,132a20,15 0 0 1 40,0", INK, 6) + dot(rightHand ? 154 : 246, 102, 13, "#4b5a61") + rect(148, 176, 104, 20, "#39444a", 'rx="6"') + [116, 284].map((x) => oval(x, 176, 17, 11, "#fbf6da", 'stroke="#39444a" stroke-width="2"')).join("") + [118, 282].map((x) => rect(x - 16, 226, 32, 26, "#22282b", 'rx="5"')).join(""));

const PINK_SOIL = "#b8593a", BLACK_SOIL = "#3b332e", SAND = "#e2cfa0";
const mandarin = fruit("#f08a1d"), apple = fruit("#cf2b2b"), apricot = fruit("#f3a53a");


/* ---------- Strassennummern und zweisprachige Schilder ---------- */
/** Staatsstrasse in Brasilien: weisses Fünfeck, oben das Kürzel, darunter die Nummer. */
const pentagon = (state: string) => shield(path("M200,30L306,92L284,236H116L94,92Z", WHITE, `stroke="${INK}" stroke-width="7" stroke-linejoin="round"`) + num(state, 112, 46) + num("123", 200, 88));
/** Regionalstrasse in Spanien: Nummer auf orangem Feld, darunter das Ziel. */
const regional = (t: string) => shield(rect(60, 48, 280, 170, WHITE, `rx="12" stroke="${INK}" stroke-width="5"`) + rect(100, 70, 200, 66, "#ee8a2e", `rx="6" stroke="${INK}" stroke-width="3"`) + num(t, 121, 52) + path("M84,178L112,158V170H150V186H112V198Z", INK) + rect(170, 164, 130, 10, INK, 'opacity=".75"') + rect(170, 184, 90, 10, INK, 'opacity=".75"'));
/** Fernstrasse in Thailand: weisses Feld mit dem Vogelwesen Garuda über der Nummer. */
const garuda = path("M200,60l9,9-4,8q22,-15 48,-12-8,9-16,9 4,5-4,8 2,5-8,7-8,5-14,2l5,13h-32l5,-13q-6,3-14,-2-10,-2-8,-7-8,-3-4,-8-8,0-16,-9 26,-3 48,12l-4,-8Z", INK);
const thai = (t: string) => shield(rect(108, 42, 184, 192, WHITE, `rx="16" stroke="${INK}" stroke-width="6"`) + garuda + num(t, 194, 74));
/** Fernstrasse in Russland: weisse Schrift im blauen Feld mit weissem Rahmen. */
const russian = (t: string) => shield(rect(70, 70, 260, 140, "#1d57a5", 'rx="12"') + rect(82, 82, 236, 116, "none", `rx="7" stroke="${WHITE}" stroke-width="6"`) + num(t, 167, 74, WHITE));
/** Schild in zwei Sprachen. Die Zeile, die den Ort verraten würde, ist nur angedeutet. */
const bilingual = (t: string, fill: string = WHITE, ink: string = INK) => shield(rect(36, 58, 328, 160, fill, `rx="12" stroke="${ink}" stroke-width="5"`) + rect(110, 84, 180, 22, ink, 'rx="6" opacity=".35"') + `<text x="200" y="178" font-family="Overpass,'Noto Sans',sans-serif" font-weight="700" font-size="${n(Math.min(64, 440 / t.length))}" text-anchor="middle" fill="${ink}">${t}</text>`);
const each = (list: string, key: (x: string) => string, draw: (x: string) => string) => Object.fromEntries(list.split(" ").map((x) => [key(x), draw(x)]));
const ROAD_SIGNS: Record<string, string> = {
  ...each("SP MG PR SC RS BA GO MT MS PE CE PI MA PA TO RO PB RN ES AL SE", (x) => `BR:road:${x}`, pentagon),
  ...each("CV EX CL CM M AS LR C", (x) => `ES:road:${x}`, (x) => regional(`${x}-123`)), "ES:road:TFGC": regional("TF-123"),
  ...each("1 2 3 4", (x) => `TH:road:n${x}`, (x) => thai(`${x}012`)),
  ...each("М-1 М-2 М-3 М-4 М-5 М-7 М-8 М-9 М-10 М-12 Р-21 Р-22 Р-176 Р-217 Р-254 Р-255 Р-256 Р-257 Р-258 Р-297 Р-504 А-360 А-370", (x) => `RU:road:${x.replace("М", "M").replace("Р", "R").replace("А", "A")}`, russian),
  "RU:script:tt": bilingual("Казан шәһәре"), "RU:script:ba": bilingual("Өфө ҡалаһы"), "RU:script:kv": bilingual("Коми му"), "RU:script:udm": bilingual("Ижкар"), "RU:script:bua": bilingual("Улаан-Үдэ"),
  "RU:script:sah": bilingual("Дьокуускай"), "RU:script:os": bilingual("Дзæуджыхъæу"), "RU:script:palochka": bilingual("Соьлжа-ГӀала"), "RU:script:krl": bilingual("Petroskoi"),
  "IN:script:or": bilingual("ଓଡ଼ିଶା", "#1f7a4a", WHITE), "IN:script:pa": bilingual("ਪੰਜਾਬ", "#1f7a4a", WHITE), "IN:script:bn": bilingual("পশ্চিমবঙ্গ", "#1f7a4a", WHITE), "IN:script:as": bilingual("অসম", "#1f7a4a", WHITE),
  "MY:script:jawi": bilingual("جالن", "#1d57a5", WHITE),
};

/* ---------- Strasse, Pfosten und Felder für den Abgleich mit den Guides ---------- */
const corn = (leaf: string) => rows((x, y, s) => line(`M${n(x)},${n(y)}v${n(-74 * s)}`, leaf, n(5 * s)) + line(`M${n(x)},${n(y - 24 * s)}q${n(12 * s)},${n(-20 * s)} ${n(22 * s)},${n(-4 * s)}M${n(x)},${n(y - 38 * s)}q${n(-12 * s)},${n(-20 * s)} ${n(-22 * s)},${n(-4 * s)}`, leaf, n(4 * s)) + line(`M${n(x)},${n(y - 72 * s)}v${n(-14 * s)}`, "#d9bf66", n(6 * s)), 5, 6);
const fence = () => [0, 1].map((k) => line(k ? "M262,176L400,268M262,168L400,244" : "M140,176L0,268M140,168L0,244", "#8a7f6c", 2.5)).join("") + [[20, 262], [80, 222], [122, 194], [280, 194], [322, 222], [382, 262]].map(([x, y], i) => rect(x - 3, y - 34 + (i > 1 && i < 4 ? 8 : 0), 6, 36, BARK)).join("");
/** Weisser Leitpfosten, die Bemalung kommt dazu. */
export const post = (body: string) => file(rect(0, 0, 400, 300, SKY) + rect(0, 200, 400, 100, "#a9a866") + rect(168, 56, 64, 210, WHITE, 'rx="6" stroke="#8b9498" stroke-width="3"') + body);
/** Blick die Strasse entlang ohne die übliche Mittellinie. */
export const street = (body: string, side: string) => file(rect(0, 0, 400, 300, SKY) + hills("#7f9a6c", 30) + rect(0, 140, 400, 160, side) + path("M190,140H212L372,300H28Z", "#73787a") + line("M192,142L40,300M210,142L360,300", WHITE, 3) + body);
/** Dorfstrasse mit Häusern, das Pflaster kommt dazu. */
const paved = (base: string, body: string) => file(rect(0, 0, 400, 300, SKY) + rect(0, 140, 400, 160, "#b7a688") + path("M0,60L168,118V146L0,230Z", "#d9a066") + path("M400,50L232,116V146L400,236Z", "#cfd8cf") + rect(30, 112, 26, 34, "#5d4a3a") + rect(330, 110, 28, 38, "#5d4a3a") + path("M184,140H216L372,300H28Z", base) + body);

const MESH = file(ground() + line("M0,58Q200,40 400,58", "#2b3236", 1.6) + arm(44) + times(9, (i) => line(`M184,${36 + i * 26}L216,${62 + i * 26}M216,${36 + i * 26}L184,${62 + i * 26}`, STEEL, 3)) + line("M184,30V276M216,30V276", STEEL, 6));
const TRIDENT = pole(line("M160,58V16M240,58V16M160,58H240M200,58V8", STEEL, 8) + [[160, 16], [200, 8], [240, 16]].map(([x, y]) => rect(x - 6, y - 2, 12, 20, "#7b4a35", 'rx="4"')).join(""));

export const REGION_DRAWINGS: Record<string, string> = {
  ...ROAD_SIGNS,
  /* Masten in Deutschland, Österreich und Russland */
  "DE:pole:round-east": pole(rect(208, 20, 7, 256, "#fff", 'opacity=".25"') + arm(), "#c3c1b8", 24),
  "DE:pole:thick-east": pole(path("M130,46H178L188,36H212L222,46H270V54H222L212,66H188L178,54H130Z", STEEL) + [136, 200, 264].map((x) => rect(x - 4, x === 200 ? 20 : 30, 8, 16, "#7b4a35", 'rx="3"')).join(""), BARK, 22),
  "DE:pole:triangle-west": pole(line("M140,84H260L200,22Z", STEEL, 7, 'stroke-linejoin="round"') + [[142, 68], [200, 4], [258, 68]].map(([x, y]) => rect(x! - 4, y!, 8, 16, "#7b4a35", 'rx="3"')).join(""), BARK, 22),
  "DE:pole:trident": TRIDENT,
  "AT:pole:tape": pole([0, 1, 2, 3, 4].map((i) => rect(185 - i * 0.4, 140 + i * 11, 30 + i * 0.8, 11, i % 2 ? WHITE : RED)).join("") + arm(), "#8a7150", 24),
  "RU:pole:long-bar": pole(rect(120, 44, 200, 9, STEEL) + [126, 176, 250, 312].map((x) => rect(x - 4, 28, 8, 16, "#7b4a35", 'rx="3"')).join("")),
  "RU:pole:angled-bar": pole(line("M130,58H214L300,30", STEEL, 9, 'stroke-linejoin="round"') + [[136, 38], [186, 38], [252, 28], [294, 14]].map(([x, y]) => rect(x! - 4, y!, 8, 16, "#7b4a35", 'rx="3"')).join("")),
  "RU:pole:mesh": MESH,
  /* Indien */
  "IN:pole:trident-ka": TRIDENT, "IN:pole:mesh-sk": MESH,
  "IN:pole:trapeze-ct": pole(arm(92, 70) + line("M136,92L172,40H228L264,92", STEEL, 7)),
  "IN:object:holes": drawPole("holes"),
  "IN:object:ladder": file(ground() + line("M0,58Q200,40 400,58", "#2b3236", 1.6) + times(8, (i) => rect(180, 66 + i * 26, 40, 9, "#9a988f", 'stroke="#4a4f50"')) + [172, 214].map((x) => rect(x, 20, 14, 256, CONCRETE, 'stroke="#4a4f50" stroke-width="2"')).join("") + arm()),
  "IN:object:tree-tn": land({ ground: "#b59a63" }, [70, 330].map((x) => tree(x, 290, 250)).join("") + [70, 330].map((x) => rect(x - 11, 222, 22, 68, INK) + rect(x - 11, 222, 22, 15, WHITE) + rect(x - 11, 256, 22, 15, WHITE)).join("") + [142, 262].map((x) => tree(x, 186, 84) + rect(x - 4, 162, 8, 24, INK) + rect(x - 4, 162, 8, 5, WHITE) + rect(x - 4, 173, 8, 5, WHITE)).join("")),
  "IN:object:kerala-yellow": closePole(rect(132, 96, 136, 92, "#f6c51b") + text("K 27", 200, 156, 44)),
  "IN:landscape:darksoil": land({ ground: BLACK_SOIL, far: hills("#a7a78c", 30), verge: "#77684f" }, furrows("#57493f", 9) + tree(48, 168, 50) + tree(352, 164, 44)),
  "IN:pole:square-hole": pole(rect(188, 72, 24, 24, "#d3e0e6", 'stroke="#4a4f50" stroke-width="2.5"') + arm(34), CONCRETE, 44),
  "IN:pole:yellow-sticker": pole(rect(184, 150, 32, 46, "#f6c51b", 'stroke="#7b6a1c"') + arm(), CONCRETE, 34),
  "IN:pole:peak-mp": pole(line("M130,92L200,34L270,92", STEEL, 9, 'stroke-linejoin="round"') + path("M176,92H224L200,126Z", "none", `stroke="${STEEL}" stroke-width="7" stroke-linejoin="round"`) + [130, 270].map((x) => rect(x - 4, 74, 8, 16, "#7b4a35", 'rx="3"')).join("") + rect(196, 14, 8, 18, "#7b4a35", 'rx="3"')),
  "IN:pole:goa": pole(arm(48, 78) + arm(96, 78)),
  "IN:landscape:bamboo-houses": land({ ground: "#7fa355", far: hills("#86a47c", 34) }, [18, 270].map((x) => [8, 38, 68, 98].map((d) => rect(x + d, 196, 5, 44, BARK)).join("") + rect(x, 154, 110, 44, "#c9a765") + times(10, (i) => line(`M${x + 5 + i * 11},154V198`, "#a5823f", 1.5)) + path(`M${x - 12},156L${x + 55},112L${x + 122},156Z`, "#8d7a58") + rect(x + 44, 166, 20, 32, "#5b4634")).join("") + times(28, (i) => { const x = i < 14 ? i * 8 : 288 + (i - 14) * 8; return line(`M${x},${286}l8,-34M${x + 8},286l-8,-34`, "#b8924a", 2.5); })),
  "IN:object:auto-black": autorickshaw("#23282a", "#f6c51b"),
  /* USA */
  ...Object.fromEntries(["I-5", "I-10", "I-15", "I-25", "I-35", "I-40", "I-70", "I-75", "I-80", "I-90", "I-95"].map((x) => [`US:road:${x}`, interstate(x.slice(2))])),
  "US:road:shield-circle": shield(rect(100, 46, 200, 200, INK, 'rx="10"') + oval(200, 146, 88, 88, WHITE) + num("27")),
  "US:road:shield-ca": shield(path("M200,40Q222,62 262,70Q300,128 292,170Q280,214 236,228Q214,234 200,250Q186,234 164,228Q120,214 108,170Q100,128 138,70Q178,62 200,40Z", "#1f7a4a", 'stroke="#f8f8f4" stroke-width="6"') + num("49", 186, 88, WHITE)),
  "US:road:shield-ks": shield(rect(96, 42, 208, 208, INK, 'rx="10"') + times(16, (i) => `<ellipse cx="200" cy="66" rx="16" ry="26" fill="#f3b81d" transform="rotate(${i * 22.5} 200 146)"/>`) + oval(200, 146, 68, 68, "#f3b81d") + num("96", 170, 70)),
  "US:road:shield-ut": shield(rect(96, 42, 208, 208, INK, 'rx="10"') + path("M108,236V214H118V192H126V160H136V130H150V100H170V74H230V100H250V130H264V160H274V192H282V214H292V236Z", WHITE, 'stroke-linejoin="round" stroke="#f8f8f4" stroke-width="8"') + num("12", 204, 86)),
  "US:road:shield-pa": shield(rect(96, 42, 208, 208, INK, 'rx="10"') + path("M108,56H292V82H278L256,236H144L122,82H108Z", WHITE) + num("28", 180, 84)),
  "US:road:shield-outline": shield(rect(84, 40, 232, 216, INK, 'rx="10"') + path("M168,52H214V96L242,104L284,104L296,146L304,168L262,200L250,240L224,232L206,196L180,186L168,198L142,180L112,146H168Z", WHITE, 'stroke-linejoin="round"') + num("71", 170, 58)),
  "US:road:letters-mo": shield(rect(100, 46, 200, 200, INK, 'rx="10"') + rect(108, 54, 184, 184, WHITE, 'rx="6"') + num("BB", 178, 92)),
  "US:landscape:kudzu": land({ ground: "#7f9f4c" }, [[60, 260, 150], [354, 256, 156], [130, 188, 72], [266, 186, 70]].map(([x, y, w]) => path(`M${x - w / 2},${y}Q${x - w * 0.52},${y - w * 0.7} ${x - w * 0.24},${y - w * 0.78}Q${x - w * 0.1},${y - w * 1.24} ${x + w * 0.12},${y - w * 0.96}Q${x + w * 0.5},${y - w * 0.94} ${x + w * 0.46},${y - w * 0.4}L${x + w * 0.54},${y}Z`, "#5b8c36") + times(46, (i) => oval(x + (mix(i + x) - 0.5) * w * 0.82, y - 6 - mix(i * 2 + x) * w * 0.7, w * 0.055, w * 0.04, i % 2 ? "#79a94a" : "#41702b"))).join("")),
  "US:landscape:cotton": land({ ground: "#9a7a55" }, rows((x, y, s, i) => bush(x, y, 28 * s, "#6d7a45") + times(6, (k) => dot(x + (mix(i * 7 + k) - 0.5) * 44 * s, y - (6 + mix(i * 5 + k) * 26) * s, 5.5 * s, "#fdfdfa")))),
  /* Kanada */
  "CA:script:arret": drawStop(["ARRÊT"]),
  "CA:script:bilingual": drawStop(["ARRÊT", "STOP"]),
  "CA:landscape:pei": land({ ground: "#86a955", verge: PINK_SOIL, far: sea }, path("M0,300V206L150,150H60L0,164Z", PINK_SOIL) + times(5, (i) => line(`M0,${222 + i * 22}L${150 - i * 4},${151 + i * 2}`, "#8f4029", 3)) + house(300, 172, 56, "#f4f3ec", "#5f6a6e")),
  "CA:object:pumpjack": land({ ground: "#c3b468" }, `<g stroke="#39444a" stroke-width="2">${path("M262,238L288,140L314,238H302L288,176L274,238Z", "#b03a2e")}${path("M222,128L352,152L350,164L220,140Z", "#b03a2e")}${path("M222,118Q196,132 206,162L222,158Z", "#b03a2e")}${rect(326, 186, 40, 52, "#6b7478")}</g>` + line("M208,160V238M344,160L346,196", "#39444a", 3) + rect(196, 236, 190, 8, "#7d8688")),
  "CA:pole:bollard-qc": drawBollard({ shape: "stick", marks: [{ y: -0.02, h: 0.2, fill: "#7d1a22" }] }),
  /* Australien */
  "AU:object:metal": pole(times(11, (i) => dot(200, 74 + i * 18, 4.5, "#d3e0e6", 'stroke="#5d666a" stroke-width="1.5"')) + arm(), "#9ba6aa", 24),
  "AU:object:yellow-signposts": land({ ground: "#c08a55" }, [276, 340].map((x) => rect(x, 130, 9, 150, "#f2c21a", 'stroke="#8d7312"')).join("") + rect(252, 70, 122, 68, "#1f7a4a", 'rx="6" stroke="#f8f8f4" stroke-width="4"') + rect(266, 88, 78, 9, WHITE) + rect(266, 110, 54, 9, WHITE)),
  "AU:pole:wrap-tas": pole(rect(184, 146, 32, 42, "#6d7c3b", 'stroke="#454f24" stroke-width="1.5"') + arm(), BARK, 24),
  "AU:pole:paint-qld": closePole(times(5, (i) => line(`M${136 + i * 30},0V300`, "#5f452e", 2)) + text("4 7 1 2", 200, 200, 42) + dot(200, 92, 24, "#1c5fb0", 'stroke="#f8f8f4" stroke-width="3"'), "#9a7a58"),
  "AU:landscape:termite": land({ ground: "#c98a52", road: "#75706a", far: hills("#9aa57e", 18) }, [[352, 290, 170], [40, 268, 128], [128, 190, 54], [290, 184, 48]].map(([x, y, h]) => path(`M${n(x - h * 0.24)},${y}Q${n(x - h * 0.2)},${n(y - h * 0.6)} ${n(x - h * 0.07)},${n(y - h * 0.94)}Q${x},${n(y - h * 1.04)} ${n(x + h * 0.08)},${n(y - h * 0.86)}Q${n(x + h * 0.22)},${n(y - h * 0.5)} ${n(x + h * 0.26)},${y}Z`, "#a35a33", 'stroke="#70371e" stroke-width="2"') + line(`M${n(x - h * 0.1)},${n(y - h * 0.1)}L${n(x - h * 0.03)},${n(y - h * 0.8)}M${n(x + h * 0.1)},${n(y - h * 0.08)}L${n(x + h * 0.04)},${n(y - h * 0.72)}`, "#70371e", n(h * 0.025))).join("") + tree(96, 164, 40, "#7f9257")),
  /* Japan */
  "JP:object:snowarrows": land({ ground: "#eef3f5", far: hills("#b9c9cf", 26) }, [[320, 262, 1], [262, 200, 0.5], [236, 172, 0.28]].map(([x, y, s]) => line(`M${x + 46 * s},${y}V${y - 206 * s}H${x}`, "#8b9498", n(8 * s)) + `<g transform="translate(${n(x - 14 * s)},${n(y - 212 * s)}) scale(${s})"><clipPath id="sa${x}"><path d="M0,0H28V62H42L14,96L-14,62H0Z"/></clipPath><g clip-path="url(#sa${x})">${rect(-14, 0, 56, 96, WHITE)}${times(3, (i) => rect(-14, i * 34, 56, 17, RED))}</g><path d="M0,0H28V62H42L14,96L-14,62H0Z" fill="none" stroke="#39444a" stroke-width="2"/></g>`).join("")),
  "JP:pole:plate-hokuriku": closePole(plate(126, 124, 148, 48, "#eceae0", text("トヤマ 2 4 1 7", 200, 156, 21))),
  "JP:pole:plate-chugoku": closePole(plate(126, 76, 148, 34, "#eceae0", text("Energia", 200, 100, 22, 'font-style="italic"')) + plate(126, 118, 148, 88, "#eceae0", text("ヒロシマ", 212, 158, 27) + text("3 1 8", 236, 194, 26)) + path("M156,228H214V216L244,238L214,260V248H156Z", "#f2c21a")),
  "JP:pole:plate-shikoku": closePole(plate(126, 80, 148, 118, "#eceae0", dot(200, 104, 14, "none", 'stroke="#2f5f9e" stroke-width="5"') + text("マツヤマ", 186, 150, 27) + text("2 0 5", 164, 186, 26))),
  "JP:pole:plate-kyushu": closePole(plate(152, 70, 96, 148, "#eceae0", text("カ", 200, 134, 58) + text("113", 200, 192, 40))),
  "JP:pole:plate-okinawa": closePole([44, 116, 188].map((y, i) => plate(130, y, 140, 62, "#eceae0", text(["ナハ", "1 2 4", "右 3"][i], 200, y + 38, 27) + line(`M140,${y + 48}H260`, INK, 2.5))).join("")),
  "JP:pole:arm-kansai": top(line("M200,112V70L254,34", STEEL, 12, 'stroke-linejoin="round" stroke-linecap="round"') + dot(256, 32, 7, "#2b3236")),
  "JP:pole:arm-shikoku": top(line("M200,112V46H262", STEEL, 12, 'stroke-linecap="round"') + dot(264, 46, 7, "#2b3236")),
  "JP:pole:arm-chubu": top(line("M184,112L200,30L216,112M190,80H210", STEEL, 6, 'stroke-linejoin="round"') + dot(200, 28, 7, "#2b3236")),
  "JP:pole:arm-chugoku": top([178, 192, 208, 222].map((x) => line(`M${x},112L${200 + (x - 200) * 0.5},40`, STEEL, 4)).join("") + rect(184, 32, 32, 9, STEEL) + dot(200, 26, 6, "#2b3236")),
  "JP:pole:arm-hokuriku": top(path("M188,112V40H262V66H212V112Z", STEEL) + dot(200, 80, 7, "#d3e0e6") + dot(236, 53, 7, "#d3e0e6")),
  "JP:pole:wires-hokkaido": file(rect(0, 0, 400, 300, "#dbe5ea") + [70, 130, 190].map((y) => line(`M0,${y}Q200,${y + 40} 400,${y}`, "#2b3236", 3) + times(9, (i) => { const x = 24 + i * 44, t = x / 400; return rect(x - 6, y + 80 * t * (1 - t) - 7, 12, 14, "#39444a", 'rx="2"'); })).join("") + rect(0, 276, 400, 24, "#eef3f5")),
  "JP:pole:guy-yellow": guy(line(GUY, "#f5c71d", 17)),
  "JP:pole:guy-spiral": guy(line(GUY, "#f5c71d", 8) + line(GUY, INK, 8, 'stroke-dasharray="5 9"')),
  "JP:pole:guy-block": guy(line(GUY, "#f5c71d", 19) + line(GUY, INK, 19, 'stroke-dasharray="24 24"')),
  "JP:object:roof-metal": land({ ground: "#9db47a", far: hills("#8aa391", 30) }, [[12, 262, 120, "#a63a34"], [292, 256, 104, "#2f6f9e"], [130, 186, 40, "#3d8060"], [246, 184, 38, "#a63a34"]].map(([x, y, w, c]) => house(+x, +y, +w, "#e9e5d9", `${c}`) + times(6, (i) => line(`M${n(+x + +w * (0.25 + i * 0.1))},${n(+y - +w * 0.82)}L${n(+x + +w * (0.02 + i * 0.19))},${n(+y - +w * 0.5)}`, "#0003", 2))).join("")),
  "JP:object:oil-tank": file(rect(0, 0, 400, 300, "#dfe6e3") + rect(0, 0, 400, 246, "#e4dccb") + times(12, (i) => line(`M0,${i * 21}H400`, "#cfc5b0", 1.5)) + rect(40, 60, 96, 84, "#7f9aa5", 'stroke="#f8f8f4" stroke-width="7"') + rect(0, 246, 400, 54, "#eef3f5") + [206, 320].map((x) => rect(x, 196, 7, 66, STEEL)).join("") + rect(184, 96, 164, 104, "#c9cfce", 'rx="24" stroke="#4a4f50" stroke-width="3"') + rect(258, 84, 16, 13, "#4a4f50") + line("M200,200V240H150", "#4a4f50", 4)),
  "JP:landscape:tea": land({ far: hills("#7c9a78", 40), ground: "#8f7f5a" }, teaRow("#2f6a34", "#5da345") + `<g transform="translate(402,0) scale(-1,1)">${teaRow("#2f6a34", "#5da345")}</g>` + path("M190,140H212L262,300H140Z", "#6b7175") + [70, 330].map((x) => rect(x - 2, 96, 4, 100, STEEL) + oval(x, 96, 16, 4, "#eef0ee", 'stroke="#5d666a"') + dot(x, 96, 4, STEEL)).join("")),
  "JP:landscape:apple": land({ far: peaks("#8fa3a8", WHITE) }, rows((x, y, s) => apple(x, y, 92 * s), 1, 4)),
  "JP:landscape:citrus": land({ far: sea, ground: "#8a9a5b" }, path("M0,300V40Q90,60 150,140L110,300Z", "#7d8f4f") + times(5, (i) => line(`M0,${96 + i * 44}Q70,${100 + i * 44} ${138 - i * 4},${150 + i * 32}`, "#b9b6a4", 7)) + times(14, (i) => mandarin(12 + (i % 4) * 34, 94 + Math.floor(i / 4) * 50 + (i % 4) * 9, 46)) + mandarin(330, 250, 90) + mandarin(376, 200, 60)),
  /* Mexiko, Argentinien, Brasilien, Chile */
  "MX:landscape:cardon": land({ far: hills("#b89a78", 30) + sea, ground: "#d1b27c" }, cactus(330, 288, 230, 4) + cactus(58, 270, 180, 3) + cactus(140, 186, 62, 2) + cactus(270, 180, 50, 2) + bush(100, 296, 20, "#8b9360")),
  "MX:landscape:avocado": land({ far: hills("#7f9a6c", 46), ground: "#a1764c" }, rows((x, y, s) => fruit("#24381f", 0.04)(x, y, 96 * s, "#3b6b34"), 1, 4)),
  "AR:landscape:pampa": land({ ground: "#93b35c" }, [36, 52, 70].map((x) => tree(x, 146, 30, DARK)).join("") + [330, 348].map((x) => tree(x, 146, 26, DARK)).join("") + [[60, 226, 1], [116, 200, 0.6], [326, 232, 1.1], [286, 188, 0.5]].map(([x, y, s]) => oval(x, y - 20 * s, 24 * s, 12 * s, "#4b3526") + oval(x + 26 * s, y - 27 * s, 9 * s, 7 * s, "#f3efe6") + [-16, -8, 10, 17].map((d) => rect(x + d * s, y - 14 * s, 4 * s, 16 * s, "#4b3526")).join("")).join("")),
  "AR:landscape:mendoza": land({ far: peaks("#8c9aa6", WHITE), ground: "#a99767" }, vines + [[112, 210, 110], [146, 180, 66], [168, 164, 40], [290, 210, 110], [256, 180, 66], [234, 164, 40], [60, 262, 190], [342, 262, 190]].map(([x, y, h]) => poplar(x, y, h)).join("")),
  "AR:landscape:chaco": land({ ground: "#a9a35c", road: "#b98d5e" }, oval(76, 250, 90, 16, "#7fa9b5") + rows((x, y, s, i) => (i % 3 ? bush(x, y, 20 * s, "#75803f") : fanPalm(x, y, 130 * s)), 1, 5)),
  "AR:landscape:cane": land({ far: hills("#4f7a4b", 76) }, rows((x, y, s) => cane(x, y, 92 * s), 5, 6)),
  "AR:landscape:araucaria": land({ far: peaks("#8c9aa6", WHITE), ground: "#b5a878" }, araucaria(336, 280, 236) + araucaria(56, 262, 200) + araucaria(130, 186, 74) + araucaria(276, 180, 62)),
  "BR:pole:plate-ma": closePole(rect(152, 86, 96, 112, "#8d8b83", 'rx="4"') + rect(160, 94, 80, 96, "#f2c21a", 'rx="3"') + text("0 4 7", 200, 138, 28) + text("2 1 6", 200, 172, 28)),
  "BR:pole:plate-rn": closePole(rect(114, 128, 172, 7, "#2b3236") + plate(154, 92, 92, 80, "#f2c21a", text("B 52", 200, 142, 32) + dot(164, 131, 4, INK) + dot(236, 131, 4, INK))),
  "BR:pole:paint-go": closePole(path("M140,92Q170,80 210,88T262,96Q270,140 260,186Q220,198 180,190T138,182Q130,130 140,92Z", "#f2c21a") + text("G 384", 200, 152, 42)),
  "BR:pole:wrap-ms": closePole(path("M112,96Q200,122 288,96V176Q200,202 112,176Z", "#f2c21a", 'stroke="#7b6a1c" stroke-width="2.5"') + text("7 0 3 1", 200, 162, 36)),
  "BR:pole:top-ce": pole(rect(196, 44, 92, 9, STEEL) + [222, 252, 280].map((x) => rect(x - 4, 28, 8, 16, "#7b4a35", 'rx="3"')).join("") + line("M206,96L262,54", STEEL, 5)),
  "BR:landscape:cane": land({ verge: PINK_SOIL }, rows((x, y, s) => cane(x, y, 104 * s), 5, 6)),
  "BR:landscape:coffee": land({ far: hills("#7a9a55", 60), verge: PINK_SOIL, ground: "#a3673f" }, rows((x, y, s, i) => bush(x, y, 30 * s, "#2f5a2c", times(5, (k) => dot(x + (mix(i * 3 + k) - 0.5) * 36 * s, y - (8 + mix(i + k * 5) * 22) * s, 3 * s, "#c0342b"))))),
  "CL:landscape:vines": land({ far: hills("#b5a06a", 52), ground: "#a98f62" }, vines),
  "CL:landscape:south": land({ far: path("M190,140L290,34L390,140Z", "#7f929c") + path("M290,34L330,76L306,70L290,84L272,68L250,76Z", WHITE) + hills("#5f8a4e", 28), ground: "#7fae52" }, house(26, 250, 96, "#9a6b42", "#5a4632") + times(4, (i) => line(`M26,${212 + i * 10}H122`, "#7b5230", 1.5)) + pine(140, 184, 56) + pine(330, 236, 120) + pine(376, 226, 100)),
  "CL:landscape:pine": land({ ground: "#9c8a5c", verge: "#b98d5e" }, rows((x, y, s) => pine(x, y, 170 * s, "#2f5d3a"), 1, 6)),
  "CL:landscape:quisco": land({ far: hills("#b59a6a", 70), ground: "#bfa470" }, times(9, (i) => cactus(18 + i * 46, 126 - (i % 3) * 14, 30, 2)) + cactus(340, 284, 170, 4) + cactus(56, 262, 140, 4) + bush(110, 270, 18, "#8b9360")),
  /* Russland */
  "RU:object:rhd": car(true),
  "RU:landscape:butterbur": land({ far: hills(DARK, 44), ground: "#6f9448" }, [[50, 296, 1.2], [356, 298, 1.25], [118, 232, 0.6], [292, 226, 0.6], [12, 240, 0.8], [394, 236, 0.8]].map(([x, y, s]) => [-34, 30, 0].map((d, i) => line(`M${x + d * 0.3 * s},${y}Q${x + d * 0.4 * s},${y - 60 * s} ${x + d * s},${y - (92 + i * 22) * s}`, "#8aa95c", n(7 * s)) + oval(x + d * s, y - (92 + i * 22) * s, 44 * s, 18 * s, i % 2 ? "#5f9440" : "#74a94c", 'stroke="#3f6a2b" stroke-width="1.5"')).join("")).join("") + rect(126, 252, 12, 40, "#33404a", 'rx="5"') + dot(132, 243, 9, "#c99f7a")),
  "RU:landscape:blacksoil": land({ ground: "#2d2723", verge: "#7c8a4a" }, furrows("#473d36", 9) + times(9, (i) => tree(i * 24 + (i > 4 ? 190 : 0), 146, 28, "#5d7f3f"))),
  "RU:landscape:drysteppe": land({ ground: "#c69a6c" }, rows((x, y, s) => line(`M${n(x)},${n(y)}l${n(-8 * s)},${n(-13 * s)}M${n(x)},${n(y)}v${n(-16 * s)}M${n(x)},${n(y)}l${n(8 * s)},${n(-13 * s)}`, "#8f8a55", n(3 * s)), 3, 6)),
  "RU:landscape:subtropic": land({ far: hills("#3f7040", 76) + rect(0, 126, 180, 14, "#4f94b5"), ground: "#7ba252" }, palm(334, 286, 236) + palm(60, 270, 200) + palm(136, 188, 74) + palm(270, 184, 68)),
  "RU:landscape:karelia": land({ far: hills("#4d6e55", 22), ground: "#8c9a68" }, oval(64, 176, 110, 20, "#6fa3ba") + pine(24, 172, 74) + pine(376, 214, 150) + pine(336, 196, 110) + path("M252,268Q262,214 312,212Q372,206 400,246V300H262Z", "#a39b95") + line("M276,240Q320,224 372,238M290,268Q330,254 390,266", "#7f7772", 3) + path("M0,300V246Q50,222 88,258L96,300Z", "#a39b95")),
  "RU:landscape:altai": land({ far: peaks("#7d8f9c", WHITE) + hills("#4f7a4b", 34), ground: "#83ad55" }, path("M0,214Q90,190 150,176Q170,170 186,142L190,142Q180,176 158,184Q90,206 0,236Z", "#6fb0c0") + [22, 58, 344, 384].map((x, i) => pine(x, 196 + (i % 2) * 26, 84)).join("")),
  "RU:landscape:hillsteppe": land({ far: hills("#c4ad6c", 66) + hills("#d1bb7b", 32), ground: "#cbb673" }, [300, 316, 334, 350].map((x) => pine(x, 128, 26)).join("") + [40, 58].map((x) => pine(x, 124, 24)).join("")),
  "RU:landscape:sandroad": land({ ground: "#7f8f58", verge: SAND }, path("M0,300V262L186,144H196L48,300ZM400,300V262L216,144H206L352,300Z", SAND) + rows((x, y, s, i) => (Math.abs(x - 201) < 150 ? "" : pine(x, y, (130 + mix(i) * 40) * s)), 3, 5) + oval(40, 210, 34, 7, "#6f93a0")),
  "RU:landscape:sunflower": land({ ground: "#5c7a35" }, rows((x, y, s) => line(`M${n(x)},${n(y)}v${n(-54 * s)}`, "#5d8a3a", n(5 * s)) + oval(x - 11 * s, y - 24 * s, 12 * s, 6 * s, "#6c9a43") + times(10, (i) => `<ellipse cx="${n(x)}" cy="${n(y - 72 * s)}" rx="${n(4.5 * s)}" ry="${n(10 * s)}" fill="#f6bf1c" transform="rotate(${i * 36} ${n(x)} ${n(y - 58 * s)})"/>`) + dot(x, y - 58 * s, 11 * s, "#5b3a1e"), 4, 6)),
  /* Indonesien, Malaysia, Thailand */
  "ID:landscape:minang": land({ far: hills("#5f8a5a", 50) }, rect(222, 182, 150, 62, "#a2573a") + times(7, (i) => rect(232 + i * 20, 196, 12, 26, i % 2 ? "#f2c96b" : "#3d2a1f")) + path("M196,96Q214,164 297,166Q380,164 398,96Q392,190 372,188H222Q202,190 196,96Z", "#4d423a", 'stroke="#2b2420" stroke-width="2"') + path("M244,112Q256,158 297,160Q338,158 350,112Q346,170 338,176H256Q248,170 244,112Z", "#6a5b4f") + palm(48, 262, 170)),
  "ID:landscape:toraja": land({ far: hills("#5f8a5a", 50) }, [250, 300, 350].map((x) => rect(x, 206, 9, 46, BARK)).join("") + rect(244, 164, 120, 44, "#8d3b2c") + times(5, (i) => rect(252 + i * 23, 172, 13, 28, i % 2 ? "#e4b04a" : INK)) + path("M196,104Q304,186 400,92Q380,166 352,170H256Q222,164 196,104Z", "#6a4c37", 'stroke="#3a281c" stroke-width="2.5"') + line("M214,124V250", BARK, 6) + palm(48, 262, 170)),
  "ID:landscape:savanna": land({ far: hills("#d1b465", 74) + hills("#dcc277", 40), ground: "#d6bb6c" }, tree(70, 212, 60, "#7f8a4a") + fanPalm(336, 250, 150) + tree(290, 172, 26, "#7f8a4a")),
  "ID:pole:strut": pole(line("M206,150L262,54M194,150L138,54", STEEL, 7) + arm(46, 78)),
  "MY:landscape:paddy": land({ far: hills("#7d9c86", 18), ground: "#8fc04a" }, times(7, (i) => line(`M0,${150 + i * i * 4}H400`, "#6b8f35", n(2 + i * 0.7))) + times(3, (i) => line(`M${60 + i * 6},${150 + i * 40}L${-10 + i * 6},${186 + i * 60}`, "#6b8f35", 4)) + path("M198,140H204L300,300H100Z", "#6b7175") + palm(352, 172, 60)),
  "MY:landscape:tea": file(rect(0, 0, 400, 300, "#d5e2e6") + hills("#7e9f89", 90, 150) + terrace("#2f6a34", "#5da345", "#3f7a3a")),
  "TH:landscape:cassava": land({ ground: "#dcc292", verge: "#e6d2a6" }, rows((x, y, s) => line(`M${n(x)},${n(y)}v${n(-38 * s)}`, "#a2674a", n(3.5 * s)) + times(6, (i) => { const a = -Math.PI * (0.02 + i * 0.19); return line(`M${n(x)},${n(y - 36 * s)}l${n(Math.cos(a) * 22 * s)},${n(Math.sin(a) * 16 * s)}`, i % 2 ? "#5d8f3c" : "#477a30", n(6 * s), 'stroke-linecap="round"'); }), 3, 6)),
  /* Türkei */
  "TR:landscape:tea": file(rect(0, 0, 400, 300, "#ccd8db") + peaks("#5d8060") + terrace("#2d6433", "#56993f", "#3a7237") + house(284, 208, 54, "#f1ece0", "#b0492f") + rect(0, 286, 400, 14, "#4f94b5")),
  "TR:landscape:hazelnut": land({ far: hills("#4f7a4b", 80), ground: "#7c9a4e" }, rows((x, y, s, i) => [-16, -6, 6, 16].map((d) => line(`M${n(x)},${n(y)}L${n(x + d * s)},${n(y - 46 * s)}`, BARK, n(3.5 * s))).join("") + oval(x, y - 54 * s, 34 * s, 26 * s, i % 2 ? "#5d8f3c" : "#508234") + times(4, (k) => dot(x + (k - 1.5) * 13 * s, y - (44 + (k % 2) * 14) * s, 4 * s, "#b98247")), 1, 5)),
  "TR:landscape:olive": land({ far: hills("#a9a878", 56) + rect(230, 128, 170, 12, "#4f94b5"), ground: "#bda070" }, rows((x, y, s) => line(`M${n(x)},${n(y)}q${n(-7 * s)},${n(-18 * s)} ${n(2 * s)},${n(-36 * s)}`, "#7d7263", n(10 * s)) + oval(x, y - 54 * s, 34 * s, 24 * s, "#8a9a78") + oval(x - 10 * s, y - 60 * s, 15 * s, 9 * s, "#a9b699"), 1, 5)),
  "TR:landscape:apricot": land({ far: peaks("#b3a184"), ground: "#b99a68" }, rows((x, y, s) => apricot(x, y, 92 * s, "#5f8f3f"), 1, 4)),
  /* Südafrika */
  "ZA:landscape:karoo": land({ far: path("M20,140L50,92H130L164,140ZM236,140L270,106H330L360,140Z", "#a98a6b"), ground: "#c6a676" }, rows((x, y, s) => oval(x, y - 5 * s, 11 * s, 7 * s, "#8b8a5e"), 3, 6) + line("M330,240L344,130L358,240M336,196H352M333,218H355", STEEL, 3) + times(12, (i) => `<rect x="341" y="94" width="6" height="28" fill="#8b9498" transform="rotate(${i * 30} 344 126)"/>`) + dot(344, 126, 5, STEEL) + times(7, (i) => rect(4 + i * 20, 222 + i * -9, 2.5, 34 - i * 3, BARK)) + line("M0,232L130,176M0,244L130,184", "#7d8688", 1.5)),
  "ZA:landscape:minedumps": land({ far: path("M0,140L24,84H164L196,140Z", "#dfc987") + path("M230,140L254,100H372L396,140Z", "#d3ba74") + line("M12,112H180M20,98H172M242,120H384", "#bda35e", 2.5), ground: "#a59a62" }, [22, 60, 96, 310, 346, 380].map((x) => house(x, 168, 26, "#e9e5d9", "#a8513a")).join("")),
  "ZA:landscape:maize": land({ ground: "#c9b266" }, rows((x, y, s) => line(`M${n(x)},${n(y)}v${n(-62 * s)}`, "#a8954a", n(4 * s)) + line(`M${n(x)},${n(y - 20 * s)}q${n(10 * s)},${n(-22 * s)} ${n(24 * s)},${n(-10 * s)}M${n(x)},${n(y - 32 * s)}q${n(-10 * s)},${n(-22 * s)} ${n(-24 * s)},${n(-10 * s)}`, "#94903f", n(5 * s)) + oval(x + 5 * s, y - 38 * s, 4.5 * s, 10 * s, "#eebf3a"), 5, 6)),
  "ZA:object:cooling": land({ ground: "#c2ab6c" }, times(4, (i) => { const x = 214 + i * 50; return path(`M${x - 24},148Q${x - 10},98 ${x - 16},62H${x + 16}Q${x + 10},98 ${x + 24},148Z`, "#c4c6c2", 'stroke="#7d8688" stroke-width="1.5"') + oval(x + 8, 44, 24, 12, "#fff", 'opacity=".85"') + oval(x + 24, 28, 28, 12, "#fff", 'opacity=".65"'); }) + rect(74, 104, 92, 44, "#8f999d") + [94, 122].map((x) => rect(x, 30, 9, 76, "#a7a39b") + rect(x, 30, 9, 9, RED)).join("")),
  /* Europa */
  "FR:landscape:corsica": land({ far: peaks("#8b8f86") + rect(0, 126, 160, 14, "#4f94b5"), ground: "#8a9560" }, rect(270, 180, 7, 104, STEEL) + rect(352, 180, 7, 104, STEEL) + rect(236, 88, 156, 100, WHITE, `rx="6" stroke="${RED}" stroke-width="7"`) + `<text x="314" y="126" font-family="sans-serif" font-weight="700" font-size="24" text-anchor="middle" fill="${INK}">Ajaccio</text><text x="314" y="168" font-family="sans-serif" font-weight="700" font-size="24" font-style="italic" text-anchor="middle" fill="${INK}">Aiacciu</text>` + line("M250,124Q282,104 312,122T380,112M252,112Q300,132 378,122", "#14181a", 5)),
  "FR:landscape:lavender": land({ far: hills("#8f9aa6", 40), ground: "#c4ae84", road: false }, times(17, (i) => { const x = (i - 8) * 58; return path(`M${n(201 + x * 0.12)},140L${n(201 + x - 20)},300H${n(201 + x + 20)}Z`, "#7b5fae") + path(`M${n(201 + x * 0.12)},140L${n(201 + x - 15)},300H${n(201 + x - 2)}Z`, "#9b82cc"); }) + rect(290, 112, 40, 30, "#d9c6a0") + path("M284,114L310,98L336,114Z", "#b5654a") + tree(272, 146, 38, DARK)),
  "ES:object:horreo": land({ far: hills("#5f8a5a", 64), ground: "#7fae52", road: false }, [96, 190, 284].map((x) => path(`M${x - 9},262L${x - 5},204H${x + 5}L${x + 9},262Z`, "#a7a199") + oval(x, 202, 20, 5, "#8f8981")).join("") + rect(74, 132, 232, 64, "#9a6b42") + times(19, (i) => rect(80 + i * 12, 140, 5, 50, "#6b4729")) + path("M58,134L82,94H298L322,134Z", "#b5553a") + path("M84,96V74M74,84H94M296,96L296,74", "none", 'stroke="#a7a199" stroke-width="6"')),
  "IT:landscape:citrus": land({ far: path("M60,140L190,50Q206,42 222,50L352,140Z", "#7d828a") + path("M190,50Q206,42 222,50L246,68L222,64L206,74L186,64L166,68Z", WHITE), ground: "#9c8a5c" }, rows((x, y, s, i) => fruit(i % 4 ? "#f08a1d" : "#f4d02a", 0.05)(x, y, 92 * s), 1, 4)),

  /* Südkorea und Neuseeland */
  "KR:landscape:plain": land({ ground: "#a9bf55" }, furrows("#8aa544", 6) + times(4, (i) => { const y = 150 + i * i * 9, q = (y - 140) * 0.66 + 3; return line(`M0,${y}H${n(200 - q)}M${n(202 + q)},${y}H400`, "#7f9648", 1.5 + i); }) + house(52, 150, 26, "#e8e4da", "#3f6fa5")),
  "NZ:landscape:vines": land({ far: hills("#b9a566", 46), ground: "#8f9a5a" }, vines),
  "NZ:landscape:maize": land({ far: hills("#6f9a55", 40) }, corn("#4f7d33")),
  "NZ:landscape:papa": land({ far: hills("#5f8a4e", 60) }, path("M0,300V30Q60,20 96,60L150,146L104,300Z", "#dccb9d") + times(7, (i) => line(`M0,${62 + i * 32}L${96 + i * 4},${76 + i * 30}`, "#bfab7c", 3)) + path("M0,40V8Q70,0 110,62Q60,34 0,40Z", LEAF)),
  "NZ:landscape:glacial": land({ far: peaks("#7d8f9c", WHITE), ground: "#b3a368" }, path("M0,140H400V188Q300,206 206,184L190,184Q100,204 0,184Z", "#35b5bd") + line("M20,160H120M250,156H370", "#7fd6d6", 3)),
  "NZ:landscape:taranaki": land({ far: path("M60,140Q150,112 196,30H206Q250,112 344,140Z", "#6d8296") + path("M196,30H206Q218,56 232,76L214,70L200,84L186,70L170,78Q184,56 196,30Z", WHITE) }, fence() + [[60, 200], [330, 214], [300, 180]].map(([x, y]) => oval(x, y, 15, 9, "#2c2a28") + oval(x + 6, y - 2, 6, 5, WHITE)).join("")),
  "NZ:landscape:steam": land({ far: hills("#4f7a4b", 44) }, [[60, 230], [320, 200], [110, 170], [280, 160]].map(([x, y]) => times(4, (i) => dot(x + (mix(i + x) - 0.5) * 30, y - 10 - i * 30, 13 + i * 7, WHITE, 'opacity=".72"')) + oval(x, y, 26, 7, "#cfc4a2")).join("")),
  "NZ:pole:holes": drawPole("holes"),
  /* Mexiko */
  "MX:pole:hanging": pole(rect(130, 44, 140, 9, STEEL) + [138, 184, 262].map((x) => rect(x - 1, 53, 2, 8, INK) + times(3, (i) => rect(x - 6, 60 + i * 8, 12, 6, "#7b4a35", 'rx="3"'))).join("")),
  "MX:pole:double": pole(rect(170, 60, 160, 9, STEEL) + line("M200,104L286,66", STEEL, 5) + [184, 250, 318].map((x) => rect(x - 5, 42, 10, 18, "#f0efe8", 'rx="4" stroke="#4a4f50"') + rect(x - 5, 22, 10, 18, "#f0efe8", 'rx="4" stroke="#4a4f50"')).join("")),
  "MX:pole:lowbar": pole(rect(196, 4, 8, 16, "#7b4a35", 'rx="3"') + rect(134, 92, 132, 9, BARK) + [142, 258].map((x) => rect(x - 4, 76, 8, 16, "#7b4a35", 'rx="3"')).join(""), "#9a7450", 22),
  "MX:pole:mesh": MESH,
  "MX:object:bollard-red": post(rect(168, 76, 64, 24, RED)),
  "MX:object:bollard-crown": post(path("M176,140V104L188,118L200,98L212,118L224,104V140Z", "#c79a2b", `stroke="${INK}" stroke-width="2"`) + rect(176, 156, 48, 9, INK, 'opacity=".3" rx="3"')),
  "MX:object:sign-cross": file(rect(0, 0, 400, 300, SKY) + rect(0, 250, 400, 50, "#c9ad78") + rect(193, 160, 14, 120, "#8b9498") + path("M200,28L300,128L200,228L100,128Z", "#b9c0c2", 'stroke="#7d8688" stroke-width="4"') + line("M150,78L250,178M250,78L150,178", "#6d7678", 18)),
  "MX:object:white-line": street(line("M200,142V300", WHITE, 7), "#5f8f45"),
  "MX:object:tar": street(path("M196,140H205L250,300H152Z", "#1f2123") + path("M199,140H202L208,300H193Z", "#e8b62c"), "#b7a468"),
  "MX:object:hex-paving": paved("#b4afa3", times(8, (d) => { const t = ((d + 0.7) / 8) ** 1.6, y = 140 + t * 160, w = 6 + t * 38, h = 3 + t * 17; return times(9, (i) => { const x = 200 + (i - 4 + (d % 2) * 0.5) * w * 1.04; return Math.abs(x - 200) > 14 + t * 150 ? "" : path(`M${n(x - w / 2)},${n(y - h / 2)}L${n(x)},${n(y - h)}L${n(x + w / 2)},${n(y - h / 2)}V${n(y + h / 2)}L${n(x)},${n(y + h)}L${n(x - w / 2)},${n(y + h / 2)}Z`, i % 2 ? "#a8a295" : "#bcb7ab", 'stroke="#77736a" stroke-width="1.5"'); }); })),
  "MX:object:three-lines": paved("#c3c1ba", [-1, 0, 1].map((k) => times(16, (i) => { const t = (i / 15) ** 1.7, y = 143 + t * 154, x = 200 + k * (9 + t * 100); return [-1, 0, 1].map((j) => oval(x + j * (1.5 + t * 14), y + (j ? 2 : 0), 1.2 + t * 8, 0.8 + t * 6, mix(i + j) > 0.5 ? "#7d7a72" : "#918d84")).join(""); })).join("")),
  "MX:object:thatch": land({ ground: "#dcd5bd", far: hills(LEAF, 30) }, [[20, 246, 128], [276, 220, 100]].map(([x, y, w]) => rect(x, y - w * 0.42, w, w * 0.42, "#efe9d8", `rx="${w * 0.16}"`) + rect(x + w * 0.42, y - w * 0.32, w * 0.16, w * 0.32, "#6b4a30") + path(`M${x - w * 0.12},${y - w * 0.36}L${x + w * 0.22},${y - w * 0.92}H${x + w * 0.78}L${x + w * 1.12},${y - w * 0.36}Z`, "#a98c58") + times(9, (i) => line(`M${n(x + w * (0.26 + i * 0.06))},${n(y - w * 0.9)}L${n(x + w * (-0.06 + i * 0.14))},${n(y - w * 0.38)}`, "#8a7044", 2))).join("")),
  "MX:landscape:red-fields": land({ ground: "#a94a30", far: hills("#8c8a62", 26), verge: "#a08c5c" }, furrows("#8d3a25", 7)),
  "MX:landscape:dark-fields": land({ ground: "#3a312c", far: hills("#7f8f6c", 30), verge: "#7c8a4a" }, furrows("#574a41", 7)),
  "MX:landscape:white-soil": land({ ground: "#5d8a44", verge: "#f7f4ea", road: "#8a8f90", far: hills(DARK, 24) }, rows((x, y, s, i) => bush(x, y, 34 * s, i % 2 ? LEAF : "#5d8f45"), 3, 6)),
  "MX:landscape:pine-rocks": land({ far: hills("#7d8468", 80), ground: "#a08a63" }, rows((x, y, s, i) => (i % 3 ? pine(x, y, 96 * s, "#3f6a3c") : oval(x, y - 9 * s, 30 * s, 19 * s, "#a9a08f") + oval(x - 6 * s, y - 15 * s, 15 * s, 8 * s, "#c2baa9")), 2, 5)),
  "MX:landscape:monterrey": land({ far: path("M0,140V70L36,30L60,66L96,14L128,58L168,22L206,72L246,10L286,60L330,26L366,70L400,44V140Z", "#8d8f92") + line("M96,14L110,120M246,10L232,116M36,30L46,110M330,26L322,112", "#72757a", 4), ground: "#b1a78f" }, [[6, 74], [84, 40], [292, 46], [340, 82]].map(([x, h], i) => rect(x, 216 - h, 52, h + 24, ["#e0c9a4", "#d8d5cd", "#c98f6b", "#e6e2d8"][i]) + times(3, (k) => rect(x + 8 + k * 15, 226 - h, 8, 10, "#56707f"))).join("")),
  "MX:landscape:boojum": land({ ground: "#c9a877", far: hills("#b08d6c", 40) }, [[60, 280, 230], [330, 286, 250], [130, 190, 90], [286, 184, 80], [20, 180, 76]].map(([x, y, h]) => path(`M${x - h * 0.05},${y}Q${x - h * 0.02},${y - h * 0.6} ${x + h * 0.08},${y - h}Q${x + h * 0.03},${y - h * 0.6} ${x + h * 0.05},${y}Z`, "#a7aa86") + times(16, (i) => line(`M${n(x + h * 0.004 * i - h * 0.01)},${n(y - h * (0.12 + i * 0.053))}h${n((i % 2 ? 1 : -1) * h * 0.09)}`, "#7d8f5b", n(h * 0.012)))).join("")),
  "MX:landscape:saguaro": land({ ground: "#c4a06e", far: hills("#a68a78", 44) }, rows((x, y, s, i) => (i % 5 ? bush(x, y, 20 * s, "#8a9a5b") : ""), 3, 6) + cactus(330, 284, 240, 2) + cactus(66, 270, 200, 2) + cactus(138, 184, 70, 1)),
  "MX:landscape:boulders": land({ ground: "#b98a62", far: "" }, times(46, (i) => { const x = mix(i) * 400, near = Math.abs(x - 201) < 40, y = near ? 128 : 60 + mix(i + 90) * 90 + Math.abs(x - 201) * 0.35, q = 14 + mix(i + 50) * 20; return oval(x, y, q * 1.2, q, i % 2 ? "#b5714c" : "#c58a62") + oval(x - q * 0.3, y - q * 0.35, q * 0.5, q * 0.3, "#dcab85"); })),
  "MX:landscape:sugarcane": land({ far: hills("#6f9a6a", 40) }, rows((x, y, s) => cane(x, y, 100 * s), 5, 6)),
  "MX:landscape:coffee": land({ far: hills("#4f7a4b", 90), ground: "#5f7f42" }, [40, 104, 300, 366].map((x) => tree(x, 176, 120, DARK)).join("") + rows((x, y, s, i) => bush(x, y, 27 * s, "#2f5a2c", times(6, (k) => dot(x + (mix(i * 7 + k) - 0.5) * 38 * s, y - (6 + mix(i * 3 + k) * 26) * s, 3.4 * s, "#c8322b"))), 3, 5)),
  "MX:landscape:oilpalm": land({ ground: "#6f9448" }, rows((x, y, s) => rect(x - 7 * s, y - 40 * s, 14 * s, 40 * s, "#5b4632") + palm(x, y, 104 * s), 1, 4)),
  "MX:landscape:coconut": land({ far: sea, ground: "#93a45c" }, rows((x, y, s) => palm(x, y, 190 * s), 1, 5)),
  "MX:landscape:popo": land({ far: path("M-20,140Q60,110 96,40L104,36L112,40Q150,112 230,140Z", "#77808c") + path("M96,40L104,36L112,40L124,68L104,60L86,66Z", WHITE) + dot(110, 24, 10, WHITE, 'opacity=".8"') + path("M190,140L236,78L264,62L290,72L318,58L348,80L420,140Z", "#87909b") + path("M236,78L264,62L290,72L318,58L348,80L320,76L290,88L262,78Z", WHITE), ground: "#c2ab62" }, rows((x, y, s) => line(`M${n(x)},${n(y)}v${n(-46 * s)}`, "#8f8a3e", n(4 * s)), 4, 5)),
  "MX:landscape:pink-lake": land({ ground: "#e59bb0", verge: "#f3ecdf", road: "#e4dccb", far: rect(0, 128, 400, 12, "#4f94b5") }, times(5, (i) => line(`M0,${156 + i * 30}H${150 - i * 24}M${252 + i * 24},${156 + i * 30}H400`, "#f3bccb", 3)) + path("M330,176L356,142L386,176Z", WHITE)),
  /* Indonesien */
  "ID:landscape:tea": file(rect(0, 0, 400, 300, "#ccd8db") + peaks("#5d8060") + terrace("#2d6433", "#56993f", "#3a7237")),
  "ID:landscape:tiled": land({ far: path("M90,140L190,46H206L310,140Z", "#7f99a8"), ground: "#7fb24a" }, times(4, (i) => line(`M0,${158 + i * 34}H${n(150 - i * 30)}M${n(250 + i * 30)},${158 + i * 34}H400`, "#5d8f38", 4)) + house(16, 214, 92, "#efe6d2", "#a4492b") + house(286, 206, 86, "#e8dcc3", "#96422a") + house(136, 158, 26, "#efe6d2", "#a4492b") + palm(384, 220, 150)),
  "ID:landscape:batak": land({ far: hills("#5f8a5a", 50) + rect(0, 122, 150, 18, "#4f94b5") }, [244, 288, 332, 372].map((x) => rect(x, 220, 9, 40, BARK)).join("") + path("M234,220L246,172H372L384,220Z", "#7d3a28") + times(5, (i) => rect(254 + i * 23, 184, 12, 14, i % 2 ? "#efe6d2" : INK)) + path("M208,92Q306,146 410,82L386,176H234Z", "#77695a") + path("M208,92L234,176L252,176Z", "#5a4d40") + house(18, 200, 56, "#8a5038", "#77695a")),
  "ID:landscape:sumba": land({ ground: "#c9b468", far: hills("#b9a55c", 40) }, [[72, 262, 1], [326, 238, 0.86]].map(([x, y, s]) => [-44, -16, 16, 44].map((d) => rect(x + d * s - 3, y - 34 * s, 6, 34 * s, BARK)).join("") + path(`M${x - 74 * s},${y - 26 * s}L${x - 24 * s},${y - 78 * s}L${x - 15 * s},${y - 176 * s}H${x + 15 * s}L${x + 24 * s},${y - 78 * s}L${x + 74 * s},${y - 26 * s}Z`, "#a08a5c") + line(`M${x - 15 * s},${y - 176 * s}l-8,-12M${x + 15 * s},${y - 176 * s}l8,-12`, BARK, 4)).join("")),
  "ID:landscape:tin": land({ ground: "#efe8d8", far: hills(LEAF, 20) }, oval(50, 206, 92, 28, "#4fc0c4") + oval(372, 236, 80, 32, "#4fc0c4") + oval(300, 164, 46, 9, "#4fc0c4") + path("M250,200L300,170L350,200Z", "#dccfb5") + [[20, 170], [130, 164], [384, 176]].map(([x, y]) => bush(x, y, 13, "#7c9a4e")).join("")),
  "ID:pole:trident": TRIDENT,
  /* Türkei */
  "TR:landscape:pistachio": land({ ground: "#b0633c", far: hills("#b99a6c", 24) }, rows((x, y, s, i) => tree(x, y, 74 * s, "#7c8f4c", times(6, (k) => dot(x + (mix(i * 5 + k) - 0.5) * 36 * s, y - (32 + mix(i + k * 3) * 26) * s, 3.6 * s, "#d98a86"))), 2, 5)),
  "TR:landscape:cotton": land({ ground: "#a07c55" }, rows((x, y, s, i) => bush(x, y, 28 * s, "#6d7a45") + times(7, (k) => dot(x + (mix(i * 7 + k) - 0.5) * 44 * s, y - (6 + mix(i * 3 + k) * 26) * s, 5 * s, WHITE)), 4, 6)),
  "TR:landscape:sunflower": land({ far: hills("#d3b23c", 26), ground: "#5c7a35" }, rows((x, y, s) => line(`M${n(x)},${n(y)}v${n(-54 * s)}`, "#5d8a3a", n(5 * s)) + dot(x, y - 58 * s, 15 * s, "#f2c230") + dot(x, y - 58 * s, 7 * s, "#5a3d22"), 4, 6)),
  "TR:landscape:salt": land({ ground: "#f6f4f0", far: hills("#9fb0bd", 14), road: false }, times(9, (i) => line(`M${(i * 53) % 90 - 40},${150 + i * i * 2}l${40 + i * 9},${6 + i}l${60 + i * 8},${-4 - i}l${70 + i * 6},${7 + i}l${80 + i * 5},${-6 - i}l${90},${5 + i}`, "#dcd6d2", 1 + i * 0.35)) + path("M0,140H400V148Q200,154 0,148Z", "#cfe3ea")),
  "TR:landscape:banana": land({ far: hills("#8c8f78", 100) + rect(0, 126, 150, 14, "#4f94b5") }, rows((x, y, s, i) => rect(x - 5 * s, y - 60 * s, 10 * s, 60 * s, "#8f9a52") + times(6, (k) => { const a = -Math.PI * (0.08 + k * 0.168), q = 62 * s; return path(`M${n(x)},${n(y - 58 * s)}Q${n(x + Math.cos(a) * q * 0.6 - 9 * s)},${n(y - 58 * s + Math.sin(a) * q - 10 * s)} ${n(x + Math.cos(a) * q)},${n(y - 58 * s + Math.sin(a) * q * 0.8)}Q${n(x + Math.cos(a) * q * 0.6 + 6 * s)},${n(y - 58 * s + Math.sin(a) * q * 0.4)} ${n(x)},${n(y - 58 * s)}Z`, (k + i) % 2 ? "#5da03f" : "#4a8a35"); }), 1, 5)),
  "TR:landscape:whitehouses": land({ far: rect(0, 118, 400, 22, "#3f86b8"), ground: "#b3a06c" }, [[0, 226, 80, 62], [60, 190, 52, 40], [262, 184, 50, 38], [304, 220, 92, 70], [120, 160, 26, 20], [240, 158, 26, 18]].map(([x, y, w, h]) => rect(x, y - h, w, h, WHITE, 'stroke="#c9ccc9" stroke-width="2"') + rect(x + w * 0.16, y - h * 0.72, w * 0.18, h * 0.28, "#3d7fb5") + rect(x + w * 0.6, y - h * 0.62, w * 0.2, h * 0.62, "#3d7fb5")).join("") + bush(106, 226, 18, "#c2417f") + bush(296, 218, 15, "#c2417f")),
  "TR:landscape:basalt": land({ ground: "#c6a76a", far: hills("#a6946c", 18) }, rows((x, y, s, i) => oval(x + mix(i) * 14, y - 7 * s, (12 + mix(i + 9) * 16) * s, (8 + mix(i + 4) * 9) * s, i % 3 ? "#35322f" : "#4a4541"), 5, 7)),
  "TR:landscape:ararat": land({ far: path("M-10,140Q90,112 150,34L166,24L186,30Q230,104 292,130L340,84L394,140Z", "#7f8b99") + path("M150,34L166,24L186,30Q204,62 222,82L198,74L180,90L160,74L136,88L118,76Q138,54 150,34Z", WHITE), ground: "#c2b061" }, rows((x, y, s) => line(`M${n(x)},${n(y)}l${n(-5 * s)},${n(-12 * s)}M${n(x)},${n(y)}l${n(5 * s)},${n(-12 * s)}`, "#9a8a45", n(2.6 * s)), 4, 6)),
  "TR:landscape:van": land({ far: peaks("#a08e74", WHITE), ground: "#b9a566" }, path("M0,140H400V176Q300,192 206,172L192,172Q90,190 0,176Z", "#2f7fb3") + line("M30,156H130M260,152H380", "#6fa9cf", 3)),
  "TR:landscape:redpine": land({ far: rect(0, 112, 230, 28, "#2f86b3"), ground: "#b9a98a" }, path("M400,300V60Q330,70 300,120L250,144L330,300Z", "#cfc4ab") + [[340, 130, 100], [380, 200, 140], [300, 180, 92], [40, 270, 170], [96, 200, 84]].map(([x, y, h]) => line(`M${x},${y}Q${x + 6},${y - h * 0.4} ${x - 2},${y - h * 0.6}`, "#7d4e33", h * 0.05) + [[0, 0.74, 0.3], [-0.16, 0.62, 0.2], [0.17, 0.6, 0.2], [0.02, 0.9, 0.18]].map(([dx, dy, q]) => oval(x + dx * h, y - dy * h, q * h, q * h * 0.55, dy > 0.7 ? "#5f8f45" : "#4d7a3a")).join("")).join("")),
};
