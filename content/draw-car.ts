/**
 * Aufnahmefahrzeug, wie man es in Street View sieht: von der Kamera auf dem Dach schräg nach unten.
 * Das Auto ist weich gezeichnet, weil Google es unkenntlich macht. Anbauteile bleiben scharf.
 * Strasse und Landschaft sind neutral erfunden und geben keinen Hinweis auf ein Land.
 */
export type CarSpec = {
  /** Autofarbe. Ohne Farbe ist nur der graue, unscharfe Fleck zu sehen. */
  body?: string;
  /** hood: Blick nach vorne, trunk: Heck, tray: offene Ladefläche eines Pick-ups */
  part?: "hood" | "trunk" | "tray";
  bars?: { fill?: string; tape?: "front-right" | "back-right"; stripes?: boolean; stickers?: boolean; four?: boolean };
  /** accent: farbiger Teil im Spiegel */
  mirrors?: { fill: string; round?: boolean; accent?: string };
  /** x in Prozent der Bildbreite, len in Pixeln, lean in Pixeln nach rechts */
  antenna?: { x: number; len: number; w?: number; lean?: number; tip?: string; tape?: boolean };
  snorkel?: { cap?: boolean };
  extra?: "tent" | "tricolore" | "brakelight" | "side-bar" | "tray-tape" | "shimmer" | "low" | "gen2" | "blurry" | "rift";
  follow?: "police" | "car";
};
/** svg: neutrales Bild für die Frage, marked: dasselbe Bild mit gelbem Kreis um das Merkmal. */
export type CarDrawing = { svg: string; marked: string };

const DARK = "#14181a";
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** Mischt zwei Farben, t = Anteil der zweiten. */
const mix = (a: string, b: string, t: number) => { const x = rgb(a), y = rgb(b); return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("")}`; };
const lit = (c: string, t: number) => mix(c, "#ffffff", t), dim = (c: string, t: number) => mix(c, "#0b1013", t);
const n = (v: number) => +v.toFixed(1);
/** Feste Zufallsfolge, damit jeder Bau dieselben Bilder liefert. */
const seeded = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const linear = (id: string, stops: [number, string][], across = false) => `<linearGradient id="${id}" x1="0" y1="0" x2="${across ? 1 : 0}" y2="${across ? 0 : 1}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`;
const blur = (id: string, sd: number) => `<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${sd}"/></filter>`;
/** Körnung, die sich mit der Fläche darunter mischt. */
const grain = (id: string, fx: number, fy: number, strength: number, seed: number) =>
  `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${fx} ${fy}" numOctaves="3" seed="${seed}" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${strength} ${strength} 0 0 ${n(-strength * 0.9)}" result="d"/><feComposite in="d" in2="SourceGraphic" operator="in" result="g"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="g"/></feMerge></filter>`;

const CLOUDS = [[60, 26, 46, 9], [92, 20, 34, 11], [128, 28, 40, 7], [262, 18, 52, 8], [300, 26, 38, 10], [352, 14, 42, 7], [206, 40, 60, 5]]
  .map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`).join("");

/** Landstrasse mit Horizont auf Höhe 74. wide: tiefere Kamera, die Strasse läuft breiter auseinander. */
function scene(wide = false): string {
  const r = seeded(77), H = 74, [a, z] = wide ? [-330, 730] : [-46, 446];
  let trees = "", tufts = "";
  for (let i = 0; i < 420; i++) {
    const x = -8 + (i % 105) * 4, gap = Math.abs(x - 200), row = Math.floor(i / 105), top = 6 + 5 * Math.sin(x / 17) + 4 * Math.sin(x / 7.3) + Math.min(13, gap / 13);
    if (gap > 14) trees += `<ellipse cx="${n(x + r() * 4)}" cy="${n(H + 1 - top * (1 - row * 0.27) + r() * 3)}" rx="${n(3.5 + r() * 3.5)}" ry="${n(3 + r() * 3)}" fill="${[["#70855d", "#7b9066"], ["#5d7350", "#677d57"], ["#4b6043", "#55694a"], ["#3f523a", "#46593e"]][row][r() > 0.5 ? 1 : 0]}"/>`;
  }
  for (let i = 0; i < 150; i++) {
    const d = r() ** 1.7, y = H + 8 + d * 215, left = i % 2 === 0, k = (y - H) / (300 - H), edge = left ? 194 + (a - 194) * k : 206 + (z - 206) * k;
    const x = left ? edge - 4 - r() * (60 + 260 * k) : edge + 4 + r() * (60 + 260 * k), s = 2 + 12 * k;
    if (x > -10 && x < 410) tufts += `<path d="M${n(x)},${n(y)}l${n(-s * 0.35)},${n(-s)}M${n(x)},${n(y)}l${n(s * 0.1)},${n(-s * 1.2)}M${n(x)},${n(y)}l${n(s * 0.5)},${n(-s * 0.8)}" stroke="${i % 3 ? "#61753f" : "#a3ab6b"}" stroke-width="${n(0.6 + 1.3 * k)}"/>`;
  }
  return `<rect width="400" height="80" fill="url(#sky)"/><g fill="#fff" opacity=".75" filter="url(#soft)">${CLOUDS}</g>
<path d="M0,66Q50,50 104,60T214,62T320,54T400,62V80H0Z" fill="#8fa5a6" filter="url(#b1)"/><g filter="url(#b1)">${trees}</g>
<g filter="url(#grass)"><rect y="${H}" width="400" height="${300 - H}" fill="url(#field)"/></g>
<path d="M191,${H}H209L${z + 34},300H${a - 34}Z" fill="#a49b84" filter="url(#b1)"/>
<g filter="url(#asphalt)"><path d="M194,${H}H206L${z},300H${a}Z" fill="url(#road)"/></g>
<path d="M197,${H}L${n(200 + (a - 200) * 0.55)},300M203,${H}L${n(200 + (z - 200) * 0.55)},300" stroke="#5d6466" stroke-width="14" opacity=".22" filter="url(#soft)"/>
<g fill="none" opacity=".85">${tufts}</g>`;
}

/** Blick in den Himmel: An den Nähten passen Wolken und Bildteile nicht zusammen. */
function rift(): string {
  const r = seeded(9);
  let puffs = "", leaves = "";
  for (let i = 0; i < 46; i++) puffs += `<ellipse cx="${n(-20 + r() * 440)}" cy="${n(20 + Math.floor(r() * 4) * 58 + r() * 26)}" rx="${n(22 + r() * 40)}" ry="${n(7 + r() * 11)}" opacity="${n(0.4 + r() * 0.5)}"/>`;
  const wires = [40, 52].map((y) => `<path d="M-80,${y + 24}Q200,${y + 128} 480,${y + 92}" fill="none" stroke="#2f3a40" stroke-width="2.2"/>`).join("");
  const parts: [string, number, number, string][] = [
    ["0,0 168,0 152,58 176,92 146,150 0,136", 0, 0, "#7fb0d6"],
    ["168,0 400,0 400,112 262,128 176,92 152,58", 46, 34, "#8dbade"],
    ["0,136 146,150 176,92 262,128 238,196 118,232 0,214", -38, 26, "#93bfe0"],
    ["400,112 262,128 238,196 118,232 128,300 400,300", 24, -40, "#a2c8e4"],
    ["0,214 118,232 128,300 0,300", 60, 12, "#aacde6"],
  ];
  let b = "";
  parts.forEach(([p, dx, dy, fill], i) => { b += `<clipPath id="r${i}"><polygon points="${p}"/></clipPath><g clip-path="url(#r${i})"><rect width="400" height="300" fill="${fill}"/><g fill="#fff" filter="url(#soft)" transform="translate(${dx} ${dy})">${puffs}</g><g transform="translate(${dx * 0.3} ${dy * 0.8})">${wires}</g></g>`; });
  b += `<g fill="none" stroke-linejoin="round"><path d="M168,0L152,58L176,92L146,150M176,92L262,128L238,196L118,232L128,300M262,128L400,112M0,136L146,150M0,214L118,232" stroke="#fff" stroke-width="2.6" opacity=".7"/><path d="M170,0L154,58L178,92L148,150M178,93L263,130L240,197L120,233L130,300M263,130L400,114M0,138L147,152M0,216L119,234" stroke="#46708f" stroke-width="1" opacity=".55"/></g>`;
  // Baumkronen am unteren Rand: von dunkel und dicht nach hell und locker.
  for (let i = 0; i < 520; i++) {
    const shade = Math.floor(i / 130), right = i % 2, reach = (right ? 108 : 82) - shade * 9, d = Math.sqrt(r()) * reach, a = r() * 1.57, bump = 1 + 0.16 * Math.sin(a * 9);
    const x = d * Math.cos(a) * bump * 1.2, y = d * Math.sin(a) * bump;
    leaves += `<ellipse cx="${n(right ? 402 - x : x - 2)}" cy="${n(302 - y)}" rx="${n(4 + r() * 4)}" ry="${n(2.5 + r() * 3)}" fill="${["#33472e", "#435a39", "#547045", "#6b8755"][shade]}"/>`;
  }
  return b + leaves;
}

/** Fahrzeug von vorne, das hinterherfährt. */
function follower(police: boolean): string {
  const c = police ? "#eef0ee" : "#a9cfa0";
  return `<g transform="translate(200 120) scale(.8)"><ellipse cx="2" cy="47" rx="56" ry="7" fill="#000" opacity=".45" filter="url(#b2)"/>
<path d="M-41,34h15v14q-7,3 -15,0zM26,34h15v14q-7,3 -15,0z" fill="#111416"/>
<path d="M-46,38V12Q-46,3 -38,0L-28,-27Q-26,-33 -19,-33H19Q26,-33 28,-27L38,0Q46,3 46,12V38Q46,42 41,42H-41Q-46,42 -46,38Z" fill="${c}"/>
<path d="M-46,38V22H46V38Q46,42 41,42H-41Q-46,42 -46,38Z" fill="${dim(c, 0.22)}"/>
<path d="M-32,-1L-24,-24Q-23,-28 -18,-28H18Q23,-28 24,-24L32,-1Z" fill="#2c3b43"/><path d="M-22,-24L-6,-27L-18,-3H-29Z" fill="#a9c3cf" opacity=".5"/>
<path d="M-38,1H38" stroke="${lit(c, 0.6)}" stroke-width="2"/><rect x="-21" y="10" width="42" height="11" rx="3" fill="#262d30"/><path d="M-19,13.500H19M-19,17H19" stroke="#768086"/>
<path d="M-42,8L-25,11V18Q-34,20 -42,17ZM42,8L25,11V18Q34,20 42,17Z" fill="#f7f3d8" stroke="#717a7d"/><rect x="-14" y="27" width="28" height="7" fill="#d9dcda" filter="url(#b1)"/>
<path d="M-40,-3l-9,-4v-7h8zM40,-3l9,-4v-7h-8z" fill="${dim(c, 0.35)}"/>${police ? `<path d="M-46,23H46V27H-46Z" fill="#1d4fa8"/><rect x="-22" y="-41" width="22" height="8" rx="3" fill="#e02a2a"/><rect x="0" y="-41" width="22" height="8" rx="3" fill="#2a62e0"/><path d="M-19,-39h12M4,-39h12" stroke="#fff" stroke-width="2" opacity=".8"/>` : ""}</g>`;
}

const SHADOW = `<path d="M124,182Q200,164 290,184Q314,232 326,306H84Q98,232 124,182Z" fill="#000" opacity=".42" filter="url(#soft)"/>`;

function hood(c: string, tricolore: boolean): string {
  const outline = "M134,176Q138,164 160,161Q200,156 240,161Q262,164 266,176L284,228L300,300H100L116,228Z";
  let b = `<path d="${outline}" fill="url(#paint)"/><path d="M134,176L116,228L108,264Q122,214 146,172ZM266,176L284,228L292,264Q278,214 254,172Z" fill="${dim(c, 0.35)}" opacity=".7"/>
<path d="M156,168Q148,196 142,224M244,168Q252,196 258,224" fill="none" stroke="${dim(c, 0.45)}" stroke-width="2.5" opacity=".7"/><path d="M168,170Q200,164 226,169L232,190Q200,182 164,196Z" fill="#fff" opacity=".28"/>`;
  if (tricolore) b += `<clipPath id="front"><path d="M134,176Q138,164 160,161Q200,156 240,161Q262,164 266,176L281,222H119Z"/></clipPath><g clip-path="url(#front)"><g filter="url(#b2)"><path d="M100,150H178L170,230H90Z" fill="#2f57ad"/><path d="M178,150H222L230,230H170Z" fill="#f6f6f4"/><path d="M222,150H310V230H230Z" fill="#cb3038"/></g></g>`;
  return b + `<path d="M134,176Q138,164 160,161Q200,156 240,161Q262,164 266,176" fill="none" stroke="${lit(c, 0.7)}" stroke-width="2.5" opacity=".8"/>
<path d="M120,222Q200,208 280,222L273,254Q200,244 127,254Z" fill="url(#glass)"/><path d="M134,222Q160,217 184,216L166,247Q148,248 136,251Z" fill="#fff" opacity=".22"/><path d="M128,223L192,219M206,219L270,223" stroke="#0c1113" stroke-width="2.5"/>
<path d="M126,253Q200,243 274,253L290,300H110Z" fill="url(#roof)"/><path d="M156,254L146,300M178,251L173,300M222,251L227,300M244,254L254,300" stroke="${dim(c, 0.3)}" stroke-width="1.8" opacity=".45"/><path d="M126,253Q200,243 274,253" fill="none" stroke="${lit(c, 0.6)}" stroke-width="2" opacity=".8"/>`;
}

function trunk(c: string, light: boolean, lamps = true): string {
  return `<path d="M130,186Q132,170 154,167Q200,162 246,167Q268,170 270,186L286,240L302,300H98L114,240Z" fill="url(#paint)"/><path d="M130,186L114,240L106,274Q122,220 144,178ZM270,186L286,240L294,274Q278,220 256,178Z" fill="${dim(c, 0.35)}" opacity=".7"/>
${lamps ? `<path d="M130,184l20,-7l-2,12l-20,8zM270,184l-20,-7l2,12l20,8z" fill="#a51f24"/>` : ""}<path d="M140,206Q200,196 260,206" fill="none" stroke="${dim(c, 0.4)}" stroke-width="2" opacity=".6"/><path d="M162,174Q200,169 232,173L236,190Q200,184 158,194Z" fill="#fff" opacity=".28"/>
<path d="M124,218Q200,206 276,218L272,256Q200,246 128,256Z" fill="url(#glass)"/><path d="M212,212Q244,213 266,217L262,238Q238,228 206,232Z" fill="#fff" opacity=".2"/>
<path d="M126,255Q200,244 274,255L290,300H110Z" fill="url(#roof)"/><path d="M156,254L146,300M178,251L173,300M222,251L227,300M244,254L254,300" stroke="${dim(c, 0.3)}" stroke-width="1.8" opacity=".45"/><path d="M126,255Q200,244 274,255" fill="none" stroke="${lit(c, 0.6)}" stroke-width="2" opacity=".8"/>${light ? `<rect x="162" y="199" width="76" height="8" rx="4" fill="#e3242b"/><path d="M168,201.500H232" stroke="#ff9a90" stroke-width="2"/>` : ""}`;
}

function tray(c: string): string {
  const floor = dim(c, 0.42);
  let ribs = "";
  for (let i = 0; i < 9; i++) ribs += `<path d="M${n(149 + i * 12.75)},184L${n(118 + i * 20.5)},300" stroke="${dim(c, 0.62)}" stroke-width="3.5"/><path d="M${n(152 + i * 12.75)},184L${n(123 + i * 20.5)},300" stroke="${lit(floor, 0.25)}" stroke-width="1.5"/>`;
  return `<path d="M126,166Q128,161 134,161H266Q272,161 274,166L318,300H82Z" fill="url(#paint)"/><path d="M142,178H258L292,300H108Z" fill="${floor}"/>${ribs}
<path d="M142,178L108,300H122L150,186H250L278,300H292L258,178Z" fill="#000" opacity=".28"/><path d="M142,178H258V190H142Z" fill="${dim(c, 0.55)}"/>
<path d="M134,163H266" stroke="${lit(c, 0.75)}" stroke-width="3"/><path d="M133,172L93,300M267,172L307,300" stroke="${lit(c, 0.6)}" stroke-width="3" opacity=".8"/>
<path d="M123,176l8,-10l3,2l-8,20l-6,8zM277,176l-8,-10l-3,2l8,20l6,8z" fill="#b8242a"/><path d="M84,292Q200,276 316,292V300H84Z" fill="url(#roof)"/>`;
}

/** Zylinder von oben, quer über das Dach. */
function rack(o: NonNullable<CarSpec["bars"]>): string {
  const f = o.fill ?? "#c9ced0", ys = o.four ? [214, 234, 256, 281] : [220, 270];
  const half = (y: number) => 88 + (y - 200) * 0.24;
  let b = `<path d="M${n(200 - half(206))},206L${n(200 - half(300))},300M${n(200 + half(206))},206L${n(200 + half(300))},300" stroke="#2a3033" stroke-width="8"/><path d="M${n(199 - half(206))},206L${n(198 - half(300))},300M${n(199 + half(206))},206L${n(198 + half(300))},300" stroke="#778085" stroke-width="2"/>`;
  ys.forEach((y, i) => {
    const w = half(y) + 13, h = (o.four ? 8 : 10) + (y - 200) * 0.055, last = i === ys.length - 1;
    b += `<rect x="${n(202 - w)}" y="${n(y + h * 0.9)}" width="${n(w * 2)}" height="${n(h * 0.8)}" rx="4" fill="#000" opacity=".4" filter="url(#b2)"/><rect x="${n(200 - w)}" y="${y}" width="${n(w * 2)}" height="${n(h)}" rx="${n(h * 0.35)}" fill="${f}"/><rect x="${n(200 - w)}" y="${y}" width="${n(w * 2)}" height="${n(h)}" rx="${n(h * 0.35)}" fill="url(#tube)"/>`;
    for (const s of [-1, 1]) b += `<rect x="${n(200 + s * half(y) - 7)}" y="${n(y - 3)}" width="14" height="${n(h + 6)}" rx="3" fill="#24292c"/><path d="M${n(200 + s * half(y) - 5)},${n(y - 1)}h10" stroke="#7d868a" stroke-width="1.5"/>`;
    const wrap = (x: number, len: number, fill: string, light: string) => `<rect x="${n(x)}" y="${n(y - 1.5)}" width="${len}" height="${n(h + 3)}" rx="2" fill="${fill}"/><path d="M${n(x + 2)},${n(y + 2)}h${len - 4}" stroke="${light}" stroke-width="1.8" opacity=".7"/>`;
    if (o.stripes) for (const s of [-1, 1]) for (const k of [0.28, 0.62]) b += wrap(200 + s * w * k - 12, 24, DARK, "#6b7478");
    if ((o.tape === "front-right" && i === 0) || (o.tape === "back-right" && last)) b += wrap(200 + half(y) - 58, 50, DARK, "#6b7478") + `<path d="M${n(200 + half(y) - 42)},${y}l-4,${n(h)}M${n(200 + half(y) - 25)},${y}l-4,${n(h)}" stroke="#4a5256" stroke-width="1.2"/>`;
    if (o.stickers && (i === 0 || last)) b += wrap(i ? 200 + half(y) - 44 : 200 - half(y) + 14, 30, "#fbfbf8", "#cfd4d5");
  });
  return b;
}

function mirrors(m: NonNullable<CarSpec["mirrors"]>): string {
  const shape = m.round ? "M-23,-2Q-23,-17 -8,-18H9Q23,-17 23,-1Q22,13 8,14H-9Q-23,13 -23,-2Z" : "M-23,-17Q-23,-19 -21,-19H20Q23,-19 23,-16L21,12Q21,14 18,14H-19Q-22,14 -22,11Z";
  const one = (x: number, s: number) => `<path d="M${x + s * 16},221L${200 - s * 78},232" stroke="#1b2023" stroke-width="9" stroke-linecap="round"/><g transform="translate(${x} 214) scale(${s} 1)"><path d="${shape}" transform="translate(3 6)" fill="#000" opacity=".35" filter="url(#b2)"/><path d="${shape}" fill="${m.fill}" stroke="${dim(m.fill, 0.6)}" stroke-width="1.5"/><path d="${shape}" fill="url(#tube)" opacity=".55"/>${m.accent ? `<path d="M-19,-8H3L-3,8H-18Z" fill="${m.accent}"/>` : ""}<path d="M-15,-13H12" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/><path d="M-20,8H19" stroke="${dim(m.fill, 0.55)}" stroke-width="3" opacity=".7"/></g>`;
  return one(86, 1) + one(314, -1);
}

const antennaBox = (a: NonNullable<CarSpec["antenna"]>, onCar: boolean) => { const x = a.x * 4, y = onCar ? 206 : 236; return { x, y, tx: x + (a.lean ?? 0), ty: y - a.len }; };
function antenna(a: NonNullable<CarSpec["antenna"]>, onCar: boolean): string {
  const { x, y, tx, ty } = antennaBox(a, onCar), w = a.w ?? 4, thick = w > 9, top = thick ? w * 0.7 : w * 0.45;
  const shaft = `M${n(x - w / 2)},${y}L${n(tx - top / 2)},${ty}Q${tx},${n(ty - top)} ${n(tx + top / 2)},${ty}L${n(x + w / 2)},${y}Z`;
  let b = `<ellipse cx="${x + 5}" cy="${y + 3}" rx="${n(w + 9)}" ry="5" fill="#000" opacity=".45" filter="url(#b2)"/><path d="${shaft}" fill="${DARK}"/><path d="M${n(x - w * 0.2)},${y - 3}L${n(tx - top * 0.15)},${ty + 2}" stroke="#8b959a" stroke-width="${n(w * 0.18)}"/>`;
  if (thick) for (let i = 1; i < 7; i++) b += `<path d="M${n(x - w / 2 + 1)},${n(y - (a.len * i) / 7)}h${n(w - 2)}" stroke="#4d565a" stroke-width="1.3"/>`;
  const at = (k: number) => [x + (tx - x) * k, y + (ty - y) * k];
  if (a.tape) for (const [k0, k1] of [[0.2, 0.36], [0.62, 0.75]]) { const [ax, ay] = at(k0), [bx, by] = at(k1); b += `<path d="M${n(ax)},${n(ay)}L${n(bx)},${n(by)}" stroke="#d8d3c2" stroke-width="${w + 5}"/><path d="M${n(ax + 3)},${n(ay)}L${n(bx + 3)},${n(by)}" stroke="#8f8b7d" stroke-width="2"/>`; for (let i = 1; i < 4; i++) b += `<path d="M${n(ax - 5)},${n(ay + ((by - ay) * i) / 4)}l10,-3" stroke="#8f8b7d"/>`; }
  if (a.tip) { const [bx, by] = at(0.82); b += `<path d="M${n(bx)},${n(by)}L${tx},${ty - 2}" stroke="#7f898d" stroke-width="${w + 2}" stroke-linecap="round"/><path d="M${n(bx)},${n(by)}L${tx},${ty - 2}" stroke="${a.tip}" stroke-width="${w - 0.5}" stroke-linecap="round"/>`; }
  return b + `<path d="M${n(x - w / 2 - 6)},${y + 4}Q${x},${y - 12} ${n(x + w / 2 + 6)},${y + 4}Z" fill="#22282b"/><path d="M${n(x - w / 2 - 2)},${y}Q${x - 1},${y - 7} ${x + 2},${y - 6}" fill="none" stroke="#7a8488" stroke-width="1.5"/>`;
}

const snorkel = (cap: boolean) => `<path d="M297,232V${cap ? 122 : 118}" stroke="#000" stroke-width="17" opacity=".3" filter="url(#b2)"/><path d="M266,226Q290,230 291,214V${cap ? 112 : 124}" fill="none" stroke="${DARK}" stroke-width="15"/><path d="M286.500,214V${cap ? 114 : 122}" stroke="#747e83" stroke-width="2.5"/><path d="M283,196h16M283,152h16" stroke="#4b5458" stroke-width="3"/>` + (cap
  ? `<ellipse cx="291" cy="110" rx="23" ry="11" fill="#0f1214"/><path d="M268,107Q270,90 291,89Q312,90 314,107Q291,116 268,107Z" fill="#23292c"/><path d="M275,102Q279,94 290,93" fill="none" stroke="#8c969a" stroke-width="2.5"/>`
  : `<path d="M281,128V106Q281,96 291,96H303Q308,96 308,101V122Q308,128 302,128Z" fill="#1b2023"/><path d="M285,122V107Q285,100 292,100" fill="none" stroke="#8c969a" stroke-width="2.5"/><path d="M305,101V123" stroke="#5e686c" stroke-width="3"/>`);

const camping = `<path d="M98,300L112,236Q200,214 288,236L302,300Z" fill="#000" opacity=".4" filter="url(#b2)"/>
<path d="M104,300L110,252Q112,236 130,234H270Q288,236 290,252L296,300Z" fill="#33483e"/><path d="M110,252Q200,240 290,252M120,276Q200,266 282,276" fill="none" stroke="#1d2b25" stroke-width="3" opacity=".7"/><path d="M118,240Q160,232 196,234L190,262Q150,262 116,268Z" fill="#fff" opacity=".12"/>
<g><rect x="112" y="206" width="104" height="36" rx="17" fill="#c9702a"/><path d="M118,214Q160,206 208,213" stroke="#f0a765" stroke-width="5" fill="none" opacity=".8"/><circle cx="126" cy="224" r="15" fill="#a8581c"/><path d="M126,224m-9,0a9,9 0 1 1 9,9a6,6 0 1 1 -5,-9" fill="none" stroke="#743b10" stroke-width="2"/></g>
<g><rect x="206" y="202" width="86" height="40" rx="18" fill="#3b5f86"/><path d="M216,211Q250,204 282,211" stroke="#86a8cb" stroke-width="5" fill="none" opacity=".8"/><circle cx="278" cy="222" r="16" fill="#2c4a6b"/><path d="M278,222m-9,0a9,9 0 1 0 9,9a6,6 0 1 0 5,-9" fill="none" stroke="#182c42" stroke-width="2"/></g>
<path d="M152,204L142,300M184,204L180,300M238,200L246,300" stroke="#17191a" stroke-width="5"/><path d="M151,204L141,300M237,200L245,300" stroke="#8b8f8c" stroke-width="1.3"/><rect x="142" y="248" width="13" height="9" fill="#b9bfc0" stroke="#333"/><rect x="236" y="250" width="13" height="9" fill="#b9bfc0" stroke="#333"/>`;

/** Stark verwischtes Auto, wenn Google fast alles unkenntlich macht. */
const smudge = (c: string, scale = 1) => `<g transform="translate(200 300) scale(${scale} ${n(1 + (scale - 1) * 0.35)}) translate(-200 -300)"><g filter="url(#soft)">${trunk(c, false, false)}</g><ellipse cx="200" cy="286" rx="70" ry="34" fill="#a7aeb0" opacity=".55" filter="url(#soft)"/></g>`;

/** Wo der gelbe Kreis sitzt: [x, y, Radius waagrecht, Radius senkrecht]. */
function marks(o: CarSpec): [number, number, number, number][] {
  const m: [number, number, number, number][] = [], a = o.antenna, x = o.extra;
  if (o.body === "#b5232a") return [[200, 228, 116, 70]];
  if (o.follow) return [[200, 116, 56, 50]];
  if (o.snorkel) return [[293, 158, 34, 78]];
  if (o.bars?.tape) return [o.bars.tape === "front-right" ? [260, 226, 40, 20] : [271, 276, 42, 20]];
  if (o.bars?.stickers) return [[125, 226, 27, 18], [288, 276, 27, 18]];
  if (o.bars && (o.bars.four || !o.mirrors)) m.push([200, 247, 130, o.bars.four ? 47 : 42]);
  if (o.mirrors && !o.bars?.four) m.push([86, 214, 34, 28], [314, 214, 34, 28]);
  if (a) { const b = antennaBox(a, !!o.body); m.push([(b.x + b.tx) / 2, (b.y + b.ty) / 2 + 2, 24 + Math.abs(a.lean ?? 0) / 2, a.len / 2 + 18]); }
  if (x === "side-bar") m.push([131, 210, 20, 30]);
  if (x === "tray-tape") return [[200, 170, 44, 22]];
  if (x === "tent") return [[200, 236, 112, 52]];
  if (x === "tricolore") return [[200, 190, 92, 42]];
  if (x === "brakelight" && o.body === "#f2f3f1") return [[200, 203, 54, 17]];
  if (x === "low" || x === "shimmer") return [[200, 234, x === "low" ? 178 : 130, 62]];
  if (x === "gen2") return [[304, 42, 62, 38], [200, 246, 132, 50]];
  if (x === "rift") return [[196, 142, 112, 92]];
  if (!m.length && o.part === "tray") return [[200, 228, 126, 72]];
  if (!m.length && o.part === "trunk") return [[200, 228, 116, 70]];
  return m;
}

export function drawCar(o: CarSpec): CarDrawing {
  const x = o.extra, c = o.body ?? "#8c9396", part = o.part ?? "hood";
  const defs = `<defs>${linear("sky", [[0, "#7fb2da"], [1, "#dbe9ef"]])}${linear("field", [[0, "#a3ad7d"], [0.35, "#8a9a60"], [1, "#71854b"]])}${linear("road", [[0, "#a9aeae"], [1, "#7b8284"]])}
${linear("paint", [[0, lit(c, 0.18)], [0.35, c], [1, dim(c, 0.22)]])}${linear("roof", [[0, lit(c, 0.25)], [1, dim(c, 0.12)]])}${linear("glass", [[0, "#52666f"], [1, "#1c272c"]])}
<linearGradient id="tube" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".25" stop-color="#fff" stop-opacity=".55"/><stop offset=".55" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
${blur("b1", 0.7)}${blur("b2", 2.6)}${blur("soft", 6)}${blur("google", 1.7)}${grain("asphalt", 0.75, 0.5, 0.55, 3)}${grain("grass", 0.32, 0.55, 0.8, 8)}
<filter id="old" x="0" y="0" width="100%" height="100%"><feGaussianBlur stdDeviation="2.1" edgeMode="duplicate"/><feColorMatrix type="saturate" values=".6"/><feComponentTransfer><feFuncR type="linear" slope=".7" intercept=".24"/><feFuncG type="linear" slope=".7" intercept=".24"/><feFuncB type="linear" slope=".7" intercept=".22"/></feComponentTransfer></filter></defs>`;
  let b: string;
  if (x === "rift") b = rift();
  else {
    b = scene(x === "low");
    if (o.follow) b += follower(o.follow === "police");
    if (x === "low") b += SHADOW + smudge(c, 1.6);
    else if (x === "gen2") b += `<circle cx="304" cy="38" r="92" fill="url(#glow)"/><circle cx="304" cy="38" r="17" fill="#fff"/><g filter="url(#b2)"><circle cx="200" cy="296" r="104" fill="#777f82"/><circle cx="200" cy="300" r="80" fill="#8f9698"/><ellipse cx="176" cy="262" rx="42" ry="20" fill="#a9afb0"/></g>`;
    else if (x === "shimmer") b += SHADOW + smudge(c, 1.08);
    else if (x === "blurry") b += SHADOW + smudge(c);
    else if (o.body) b += SHADOW + `<g filter="url(#google)">${part === "tray" ? tray(c) : part === "trunk" ? trunk(c, x === "brakelight") : hood(c, x === "tricolore")}</g>` + (x === "tray-tape" ? `<path d="M172,160H228L231,182H169Z" fill="${DARK}"/><path d="M175,163H225M189,161l-3,20M210,161l2,20" stroke="#566065" stroke-width="1.8"/>` : "");
    else b += SHADOW + smudge(c);
    if (o.mirrors) b += mirrors(o.mirrors);
    if (o.bars) b += rack(o.bars);
    if (x === "tent") b += camping;
    if (o.snorkel) b += snorkel(!!o.snorkel.cap);
    if (x === "side-bar") b += `<path d="M131,234V190" stroke="${DARK}" stroke-width="7" stroke-linecap="round"/><path d="M129.500,230V192" stroke="#8b959a" stroke-width="1.5"/><ellipse cx="131" cy="236" rx="10" ry="4" fill="#22282b"/>`;
    if (o.antenna) b += antenna(o.antenna, !!o.body);
    if (x === "blurry") b = `<rect width="400" height="300" fill="#b9bdb8"/><g filter="url(#old)">${b}</g>`;
  }
  const ring = marks(o).map(([cx, cy, rx, ry]) => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}"/>`).join("");
  const file = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">${defs}<clipPath id="all"><rect width="400" height="300"/></clipPath><g clip-path="url(#all)">${body}</g></svg>`;
  return { svg: file(b), marked: file(b + (ring && `<g fill="none" stroke="#14181a" stroke-width="8" opacity=".55">${ring}</g><g fill="none" stroke="#ffc81f" stroke-width="4.5">${ring}</g>`)) };
}
