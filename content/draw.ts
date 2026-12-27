/** Eigene SVG-Zeichnungen. Jede Funktion liefert ein vollständiges SVG als Text. */

const INK = "#1c2226", SIGN_RED = "#c4161c", SIGN_BLUE = "#0a4fa3", SIGN_YELLOW = "#ffc81f", WHITE = "#f8f8f4", GREY = "#b9bfc2";

const svg = (w: number, h: number, body: string, bg = "#dfe5e2") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>`;

/* ---------- Kennzeichen ---------- */
export type PlateSpec = {
  bg: string; fg?: string; border?: string;
  left?: string | [string, string]; right?: string; top?: string; bottom?: string;
  dot?: string; short?: boolean; emblem?: string[]; blocks?: number;
};
/** Zeichnet ein Kennzeichen unscharf wie in Street View: Farben und Streifen, keine echten Zeichen. */
function plate(p: PlateSpec, x: number, y: number, w: number): string {
  const h = p.short ? w * 0.5 : w * 0.215, fg = p.fg ?? INK;
  const id = `c${Math.round(x)}-${Math.round(y)}`;
  let b = `<filter id="b${id}" x="-5%" y="-15%" width="110%" height="130%"><feGaussianBlur stdDeviation="${w * 0.011}"/></filter><g filter="url(#b${id})"><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/></clipPath><g clip-path="url(#${id})">`;
  b += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${p.bg}"/>`;
  const s = p.short ? w * 0.12 : w * 0.085;
  if (Array.isArray(p.left)) b += `<rect x="${x}" y="${y}" width="${s}" height="${h / 2}" fill="${p.left[0]}"/><rect x="${x}" y="${y + h / 2}" width="${s}" height="${h / 2}" fill="${p.left[1]}"/>`;
  else if (p.left) b += `<rect x="${x}" y="${y}" width="${s}" height="${h}" fill="${p.left}"/>`;
  if (p.right) b += `<rect x="${x + w - s}" y="${y}" width="${s}" height="${h}" fill="${p.right}"/>`;
  if (p.top) b += `<rect x="${x}" y="${y}" width="${w}" height="${h * 0.24}" fill="${p.top}"/>`;
  if (p.bottom) b += `<rect x="${x}" y="${y + h * 0.62}" width="${w}" height="${h * 0.38}" fill="${p.bottom}"/>`;
  let from = x + (p.left ? s : 0) + w * 0.05;
  const to = x + w - (p.right ? s : 0) - w * 0.05;
  if (p.dot) { b += `<circle cx="${from + h * 0.22}" cy="${y + h / 2}" r="${h * 0.24}" fill="${p.dot}"/>`; from += h * 0.6; }
  const n = p.blocks ?? 6, cy = y + h * (p.top ? 0.38 : p.bottom ? 0.14 : p.short ? 0.28 : 0.22), ch = h * (p.bottom ? 0.44 : p.top ? 0.48 : p.short ? 0.44 : 0.56);
  const em = p.emblem ?? [];
  const a = from + (em[0] ? w * 0.09 : 0), z = to - (em[1] ? w * 0.09 : 0), step = (z - a) / n;
  if (em[0]) b += `<rect x="${from}" y="${cy + ch * 0.15}" width="${w * 0.06}" height="${ch * 0.7}" rx="2" fill="${em[0]}"/>`;
  if (em[1]) b += `<rect x="${to - w * 0.06}" y="${cy + ch * 0.15}" width="${w * 0.06}" height="${ch * 0.7}" rx="2" fill="${em[1]}"/>`;
  for (let i = 0; i < n; i++) b += `<rect x="${a + i * step + step * 0.14}" y="${cy}" width="${step * 0.72}" height="${ch}" rx="3" fill="${fg}" opacity="${i % 2 ? 0.72 : 0.86}"/>`;
  return b + `</g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="none" stroke="${p.border ?? "#2b3236"}" stroke-width="2.5"/></g>`;
}
export function drawPlate(front: PlateSpec, rear?: PlateSpec): string {
  const label = (t: string, y: number) => `<text x="200" y="${y}" font-family="sans-serif" font-size="15" text-anchor="middle" fill="#5b666b">${t}</text>`;
  const fw = front.short ? 190 : 320, fh = front.short ? 95 : 69;
  if (!rear) return svg(400, 300, plate(front, 200 - fw / 2, 150 - fh / 2, fw));
  const rw = rear.short ? 190 : 320;
  return svg(400, 300, label("vorne", 36) + plate(front, 200 - fw / 2, 46, fw) + label("hinten", 176) + plate(rear, 200 - rw / 2, 186, rw));
}

/* ---------- Poller ---------- */
export type BollardShape = "wedge" | "slant" | "round" | "point" | "stick" | "baton" | "cone" | "block" | "low" | "square-point" | "skittle";
export type Mark = { y: number; h: number; fill: string; w?: number; x?: number; skew?: number; kind?: "band" | "rect" | "circle" };
export type BollardSpec = { shape: BollardShape; body?: string; marks: Mark[]; back?: Mark[] };

function bollard(spec: BollardSpec, marks: Mark[], cx: number, id: string): string {
  const base = 268;
  const S: Record<BollardShape, [w: number, top: number, path: (l: number, r: number, t: number) => string]> = {
    wedge: [58, 40, (l, r, t) => `M${l},${base}V${t + 14}L${r - 6},${t}Q${r},${t} ${r},${t + 6}V${base}Z`],
    slant: [58, 40, (l, r, t) => `M${l},${base}V${t + 26}L${r},${t}V${base}Z`],
    round: [52, 40, (l, r, t) => `M${l},${base}V${t + 22}Q${l},${t} ${cx},${t}Q${r},${t} ${r},${t + 22}V${base}Z`],
    point: [54, 34, (l, r, t) => `M${l},${base}V${t + 30}Q${l + 6},${t + 6} ${cx},${t}Q${r - 6},${t + 6} ${r},${t + 30}V${base}Z`],
    stick: [22, 40, (l, r, t) => `M${l},${base}V${t}H${r}V${base}Z`],
    baton: [36, 40, (l, r, t) => `M${l},${base}V${t + 16}Q${l},${t} ${cx},${t}Q${r},${t} ${r},${t + 16}V${base}Z`],
    cone: [104, 110, (l, r, t) => `M${l},${base}L${cx - 18},${t}H${cx + 18}L${r},${base}Z`],
    block: [62, 60, (l, r, t) => `M${l},${base}V${t}H${r}V${base}Z`],
    low: [92, 150, (l, r, t) => `M${l},${base}L${l + 14},${t + 10}Q${l + 16},${t} ${l + 26},${t}H${r - 26}Q${r - 16},${t} ${r - 14},${t + 10}L${r},${base}Z`],
    skittle: [52, 44, (l, r, t) => `M${l},${base}V${t + 122}L${l + 9},${t + 104}V${t + 8}Q${l + 10},${t} ${cx},${t}Q${r - 10},${t} ${r - 9},${t + 8}V${t + 104}L${r},${t + 122}V${base}Z`],
    "square-point": [56, 44, (l, r, t) => `M${l},${base}V${t + 26}L${cx},${t}L${r},${t + 26}V${base}Z`],
  };
  const [w, t, path] = S[spec.shape], l = cx - w / 2, r = cx + w / 2, d = path(l, r, t), H = base - t;
  let b = `<ellipse cx="${cx}" cy="${base}" rx="${w * 0.85}" ry="9" fill="#8d9a86" opacity=".6"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path d="${d}" fill="${spec.body ?? WHITE}"/>`;
  for (const m of marks) {
    const y = t + m.y * H, h = m.h * H;
    if (m.kind === "circle") b += `<circle cx="${cx + (m.x ?? 0) * w}" cy="${y}" r="${h}" fill="${m.fill}" stroke="#0003"/>`;
    else if (m.kind === "rect") { const rw = (m.w ?? 0.36) * w; b += `<rect x="${cx + (m.x ?? 0) * w - rw / 2}" y="${y}" width="${rw}" height="${h}" rx="2" fill="${m.fill}" stroke="#0002"/>`; }
    else { const k = (m.skew ?? 0) * w; b += `<path d="M${l - 2},${y + k}L${r + 2},${y - k}V${y + h - k}L${l - 2},${y + h + k}Z" fill="${m.fill}"/>`; }
  }
  return b + `<rect x="${r - w * 0.2}" y="${t}" width="${w * 0.2}" height="${H}" fill="#000" opacity=".08"/></g><path d="${d}" fill="none" stroke="#39444a" stroke-width="2.5"/>`;
}
export function drawBollard(s: BollardSpec): string {
  const ground = `<rect y="262" width="400" height="38" fill="#a9b79b"/>`;
  if (!s.back) return svg(400, 300, ground + bollard(s, s.marks, 200, "f"));
  const lab = (x: number, t: string) => `<text x="${x}" y="292" font-family="sans-serif" font-size="14" text-anchor="middle" fill="#344038">${t}</text>`;
  return svg(400, 300, ground + bollard(s, s.marks, 130, "f") + bollard(s, s.back, 270, "r") + lab(130, "vorne") + lab(270, "hinten"));
}

/* ---------- Kurvenpfeile ---------- */
export function drawChevron(arrow: string, bg: string): string {
  const c = (x: number) => `<path d="M${x},84H${x + 40}L${x + 88},150L${x + 40},216H${x}L${x + 48},150Z" fill="${arrow}"/>`;
  return svg(400, 300, `<rect x="98" y="230" width="8" height="70" fill="#8b9498"/><rect x="294" y="230" width="8" height="70" fill="#8b9498"/><rect x="52" y="66" width="296" height="168" rx="8" fill="${bg}" stroke="#39444a" stroke-width="2.5"/>${c(74)}${c(156)}${c(238)}`);
}

/* ---------- Schilder ---------- */
const person = `<g stroke="${INK}" stroke-width="9" stroke-linecap="round" fill="none"><circle cx="198" cy="112" r="9" fill="${INK}" stroke="none"/><path d="M196,128L190,164"/><path d="M194,134L176,150M196,134L214,148"/><path d="M190,164L174,194M190,164L208,178L212,196"/></g>`;
/** Fussgängerstreifen-Schild. vertical = Anzahl senkrechter Streifen, horizontal = waagrechte Linien. */
export function drawCrossing(o: { vertical?: number; horizontal?: number; tall?: boolean; yellow?: boolean }): string {
  const y0 = o.tall ? 14 : 34, h = o.tall ? 268 : 232;
  let s = "";
  if (o.vertical) {
    const n = o.vertical, a = 116, z = 284, step = (z - a) / (n * 2 - 1);
    for (let i = 0; i < n; i++) {
      const x1 = a + i * 2 * step, x2 = x1 + step, lean = (x: number) => 200 + (x - 200) * 0.82;
      s += `<path d="M${x1},224L${lean(x1)},200H${lean(x2)}L${x2},224Z" fill="${INK}"/>`;
    }
  }
  for (let i = 0; i < (o.horizontal ?? 0); i++) s += `<rect x="${118 + i * 4}" y="${216 - i * 14}" width="${164 - i * 8}" height="6" fill="${INK}"/>`;
  const inner = o.yellow ? "#ffe45c" : WHITE;
  return svg(400, 300, `<rect x="84" y="${y0}" width="232" height="${h}" rx="12" fill="${SIGN_BLUE}" stroke="#f8f8f4" stroke-width="5"/><path d="M200,62L304,234H96Z" fill="${inner}" transform="translate(0,-2)"/>${person}${s}`);
}
export function drawWarning(kind: "diamond" | "triangle-white" | "triangle-yellow"): string {
  const curve = `<path d="M196,212V176Q196,160 208,150T206,118" fill="none" stroke="${INK}" stroke-width="13"/><path d="M188,122L206,92L222,120Z" fill="${INK}"/>`;
  if (kind === "diamond") return svg(400, 300, `<rect x="196" y="230" width="8" height="70" fill="#8b9498"/><rect x="112" y="62" width="176" height="176" rx="12" fill="${SIGN_YELLOW}" stroke="${INK}" stroke-width="6" transform="rotate(45 200 150)"/>${curve}`);
  return svg(400, 300, `<rect x="196" y="240" width="8" height="60" fill="#8b9498"/><path d="M200,30L334,250H66Z" fill="${kind === "triangle-white" ? WHITE : SIGN_YELLOW}" stroke="${SIGN_RED}" stroke-width="24" stroke-linejoin="round"/>${curve}`);
}
export function drawStop(lines: string[], o: { shape?: "octagon" | "triangle"; ink?: string; hand?: boolean } = {}): string {
  const ink = o.ink ?? WHITE;
  const octo = (r: number) => Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 8 + (i * Math.PI) / 4; return `${200 + r * Math.cos(a)},${150 + r * Math.sin(a)}`; }).join(" ");
  const shape = o.shape === "triangle"
    ? `<path d="M52,42H348L200,284Z" fill="${WHITE}" stroke="${WHITE}" stroke-width="14" stroke-linejoin="round"/><path d="M62,48H338L200,272Z" fill="${SIGN_RED}" stroke="${SIGN_RED}" stroke-width="10" stroke-linejoin="round"/>`
    : `<polygon points="${octo(136)}" fill="${ink}"/><polygon points="${octo(125)}" fill="${SIGN_RED}"/>`;
  const long = Math.max(0, ...lines.map((l) => l.length));
  const size = lines.length > 1 ? 50 : long > 6 ? 40 : long > 4 ? 60 : 74, cy = o.shape === "triangle" ? 112 : 150;
  const text = lines.map((l, i) => `<text x="200" y="${cy + size * 0.36 + (i - (lines.length - 1) / 2) * size * 1.12}" font-family="Overpass, 'Noto Sans', sans-serif" font-weight="800" font-size="${i && lines.length > 1 ? size * 0.8 : size}" text-anchor="middle" fill="${ink}">${l}</text>`).join("");
  const hand = o.hand ? `<g fill="${WHITE}"><rect x="164" y="148" width="72" height="72" rx="20"/><rect x="164" y="98" width="15" height="70" rx="7.5"/><rect x="183" y="84" width="15" height="84" rx="7.5"/><rect x="202" y="86" width="15" height="84" rx="7.5"/><rect x="221" y="100" width="15" height="70" rx="7.5"/><rect x="236" y="146" width="16" height="54" rx="8" transform="rotate(28 236 190)"/></g>` : "";
  return svg(400, 300, shape + text + hand);
}

/* ---------- Strassenlinien ---------- */
export type LineSpec = { x: number; color: string; dash?: "none" | "long" | "short" | "square"; w?: number };
/** x von -1 (linker Rand) bis 1 (rechter Rand), perspektivisch gezeichnet. */
export function drawRoad(lines: LineSpec[]): string {
  const P = (x: number, t: number): [number, number] => { const half = 16 + 170 * t; return [200 + x * half, 92 + 208 * t]; };
  let b = `<rect width="400" height="92" fill="#c9dbe4"/><rect y="92" width="400" height="208" fill="#9fb087"/><path d="M182,92H218L388,300H12Z" fill="#6b7175"/>`;
  for (const l of lines) {
    const w = l.w ?? 0.028;
    const seg = (a: number, z: number) => { const [x1, y1] = P(l.x - w, a), [x2] = P(l.x + w, a), [x3, y3] = P(l.x + w, z), [x4] = P(l.x - w, z); return `<path d="M${x1.toFixed(1)},${y1.toFixed(1)}H${x2.toFixed(1)}L${x3.toFixed(1)},${y3.toFixed(1)}H${x4.toFixed(1)}Z" fill="${l.color}"/>`; };
    if (!l.dash || l.dash === "none") { b += seg(0.02, 1); continue; }
    const [n, fill] = l.dash === "long" ? [9, 0.6] : l.dash === "short" ? [16, 0.5] : [30, 0.45];
    const depth = (u: number) => u ** 2.1;
    for (let i = 1; i < n; i++) b += seg(depth(i / n), depth((i + fill) / n));
  }
  return svg(400, 300, b);
}

/* ---------- Strommasten ---------- */
/** Mastformen ausserhalb Europas. */
export type PoleExtra = "possum" | "red-band" | "tiny-holes" | "low-holes" | "groove" | "steps" | "stobie" | "striped-base" | "trident" | "three-arms" | "small-steps" | "white-base" | "a-top" | "lattice" | "pad" | "side-three" | "tricolour";

export function drawPole(kind: "holes" | "ladder" | "ladder-plate" | "octagon" | "harp" | "stripes-full" | "stripes-band" | "bands" | "can-transformer" | PoleExtra): string {
  const g = `<rect width="400" height="250" fill="#d3e0e6"/><rect y="250" width="400" height="50" fill="#a9b79b"/>`;
  const wires = (y: number) => `<path d="M0,${y + 6}Q100,${y + 16} 200,${y}T400,${y + 6}" stroke="#2b3236" stroke-width="1.6" fill="none"/>`;
  const conc = "#b4b2a9", wood = "#7a5a3d";
  const shaft = (c: string, a = 13, z = 19) => `<path d="M${200 - a},22L${200 - z},276H${200 + z}L${200 + a},22Z" fill="${c}" stroke="#4a4f50" stroke-width="2"/>`;
  const arm = `<rect x="138" y="40" width="124" height="8" fill="#5d666a"/>${[144, 200, 256].map((x) => `<rect x="${x - 4}" y="26" width="8" height="15" rx="3" fill="#7b4a35"/>`).join("")}`;
  let b = "";
  if (kind === "holes") { b = shaft(conc, 14, 24); for (let i = 0; i < 9; i++) b += `<rect x="${194 - i * 0.5}" y="${62 + i * 21}" width="${12 + i}" height="13" rx="6" fill="#d3e0e6" stroke="#6c6c64"/>`; b += arm; }
  if (kind === "ladder" || kind === "ladder-plate") {
    b = shaft(conc, 14, 26);
    const from = kind === "ladder" ? 5 : 0;
    for (let i = from; i < 11; i++) { const y = 56 + i * 19, w = 8 + i * 0.8; b += `<rect x="${200 - w}" y="${y}" width="${w * 2}" height="13" fill="#85837b"/>`; }
    if (kind === "ladder") for (let i = 0; i < 6; i++) b += `<circle cx="200" cy="${64 + i * 15}" r="3" fill="#4a4f50"/>`;
    else b += `<rect x="191" y="184" width="18" height="12" fill="${SIGN_BLUE}" stroke="#fff"/>`;
    b += arm;
  }
  if (kind === "octagon") b = `${shaft(conc, 14, 23)}<path d="M193,22L189,276M207,22L211,276" stroke="#8b897f" stroke-width="2.5"/><path d="M193,22L186,276H177L186,22Z" fill="#000" opacity=".12"/>${arm}`;
  if (kind === "harp") b = `${shaft("#4f3524", 10, 15)}<g fill="none" stroke="#5d666a" stroke-width="5"><path d="M210,34H250V130H210"/></g>${[40, 62, 84, 106, 126].map((y) => `<rect x="250" y="${y - 5}" width="16" height="10" rx="4" fill="#e9e6da" stroke="#5d666a"/>`).join("")}`;
  const stripes = (y1: number, y2: number) => { let s = `<clipPath id="st"><path d="M179,${y1}H221V${y2}H179Z"/></clipPath><g clip-path="url(#st)"><rect x="176" y="${y1}" width="50" height="${y2 - y1}" fill="${INK}"/>`; for (let y = y1 - 60; y < y2 + 40; y += 24) s += `<path d="M176,${y + 40}L226,${y}V${y + 12}L176,${y + 52}Z" fill="${SIGN_YELLOW}"/>`; return s + `</g>`; };
  if (kind === "stripes-full") b = shaft(conc, 15, 21) + stripes(170, 277) + arm;
  if (kind === "stripes-band") b = shaft(conc, 15, 21) + stripes(158, 218) + arm;
  if (kind === "bands") { b = shaft("#8f8d86", 14, 20); for (let i = 0; i < 5; i++) b += `<rect x="180" y="${176 + i * 16}" width="40" height="16" fill="${i % 2 ? SIGN_YELLOW : INK}"/>`; b += arm; }
  if (kind === "can-transformer") b = `${shaft(wood, 11, 15)}${arm}<rect x="216" y="76" width="46" height="66" rx="8" fill="#9aa3a6" stroke="#4a4f50" stroke-width="2"/><rect x="224" y="64" width="7" height="13" fill="#7b4a35"/><rect x="246" y="64" width="7" height="13" fill="#7b4a35"/><rect x="209" y="92" width="8" height="8" fill="#4a4f50"/>`;
  const paint = (y: number, h: number, fill: string, w = 46) => `<rect x="${200 - w / 2}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
  const isolator = (x: number, y: number) => `<rect x="${x - 4}" y="${y - 15}" width="8" height="15" rx="3" fill="#7b4a35"/>`;
  if (kind === "possum") b = `${shaft(wood, 12, 16)}<rect x="183" y="120" width="34" height="44" fill="#cfd6d8" stroke="#6b7478" stroke-width="2"/>${arm}`;
  if (kind === "red-band") b = `${shaft("#2f3538", 9, 13)}${paint(176, 24, "#cf1b24", 27)}${paint(200, 24, "#f4f5f2", 27)}${arm}`;
  if (kind === "tiny-holes") { b = shaft(conc, 15, 21); for (let i = 0; i < 17; i++) b += `<ellipse cx="200" cy="${62 + i * 12}" rx="1.8" ry="3.4" fill="#3d4243"/>`; b += arm; }
  if (kind === "low-holes") { b = shaft(conc, 14, 26); for (let i = 0; i < 5; i++) b += `<rect x="${190 - i * 0.6}" y="${152 + i * 22}" width="${20 + i * 1.2}" height="15" rx="4" fill="#d3e0e6" stroke="#6c6c64"/>`; b += arm; }
  if (kind === "groove") { b = `${shaft(conc, 15, 23)}<path d="M196,92H204L207,240H193Z" fill="#85837b"/>`; for (let i = 0; i < 4; i++) b += `<circle cx="200" cy="${56 + i * 9}" r="2.2" fill="#3d4243"/>`; b += arm; }
  if (kind === "steps") { b = shaft(conc, 14, 26); for (let i = 0; i < 10; i++) { const w = 9 + i * 0.9; b += `<rect x="${200 - w}" y="${58 + i * 21}" width="${w * 2}" height="13" fill="#85837b"/>`; } b += arm; }
  if (kind === "small-steps") { b = shaft(conc, 11, 18); for (let i = 0; i < 20; i++) b += `<rect x="195" y="${54 + i * 10.8}" width="10" height="5" fill="#6f6d66"/>`; b += arm; }
  if (kind === "stobie") b = `<path d="M184,22L176,276H224L216,22Z" fill="${conc}"/><path d="M184,22L176,276H184L191,22ZM209,22L216,276H224L216,22Z" fill="#7c4c36"/>${[70, 120, 170, 220].map((y) => `<circle cx="200" cy="${y}" r="3" fill="#7c4c36"/>`).join("")}${arm}`;
  if (kind === "striped-base") { b = shaft("#8f999d", 10, 15); for (let i = 0; i < 6; i++) b += paint(168 + i * 18, 18, i % 2 ? "#f4f5f2" : INK, 31); b += arm; }
  if (kind === "trident") b = `${shaft(wood, 10, 15)}<g stroke="#5d666a" stroke-width="6" fill="none"><path d="M152,40V62H248V40M200,62V20"/></g>${isolator(152, 42)}${isolator(200, 24)}${isolator(248, 42)}`;
  if (kind === "three-arms") b = `${shaft(conc, 11, 17)}<g stroke="#5d666a" stroke-width="7"><path d="M200,48H254M200,78H146M200,108H254"/></g>${isolator(250, 46)}${isolator(150, 76)}${isolator(250, 106)}`;
  if (kind === "side-three") b = `${shaft(wood, 10, 15)}${[44, 74, 104].map((y) => `<path d="M210,${y}H232" stroke="#5d666a" stroke-width="5"/><rect x="230" y="${y - 9}" width="18" height="13" rx="4" fill="#7b4a35"/>`).join("")}`;
  if (kind === "white-base") b = `${shaft(wood, 11, 16)}<path d="M186,190L184,276H216L214,190Z" fill="#f4f5f2"/>${arm}`;
  if (kind === "a-top") b = `${shaft(wood, 10, 15)}<path d="M150,72L200,26L250,72M150,72H250" stroke="#5d666a" stroke-width="7" fill="none" stroke-linejoin="round"/>${isolator(150, 70)}${isolator(200, 26)}${isolator(250, 70)}`;
  if (kind === "lattice") { b = `<path d="M188,22L174,276M212,22L226,276" stroke="#6d777b" stroke-width="5" fill="none"/>`; for (let i = 0; i < 10; i++) { const a = 188 - i * 1.4, z = 212 + i * 1.4, y = 26 + i * 25; b += `<path d="M${a},${y}L${z + 1},${y + 25}M${z},${y}L${a - 1},${y + 25}" stroke="#6d777b" stroke-width="3"/>`; } b += arm; }
  if (kind === "pad") { b = shaft(conc, 15, 21) + `<clipPath id="pd"><rect x="181" y="204" width="38" height="56"/></clipPath><rect x="181" y="204" width="38" height="56" fill="${SIGN_YELLOW}"/><g clip-path="url(#pd)">${[0, 1, 2, 3].map((i) => `<path d="M176,${222 + i * 22}L226,${190 + i * 22}V${200 + i * 22}L176,${232 + i * 22}Z" fill="${INK}"/>`).join("")}</g>` + arm; }
  if (kind === "tricolour") b = shaft(conc, 13, 18) + paint(170, 18, "#f07f13", 36) + paint(188, 18, "#f4f5f2", 36) + paint(206, 18, SIGN_BLUE, 37) + arm;
  return svg(400, 300, g + wires(34) + b);
}

/* ---------- Taxis ---------- */
export function drawTaxi(o: { body: string; fender?: string; roof?: string; check?: boolean }): string {
  const f = o.fender ?? o.body;
  let b = `<rect y="222" width="400" height="78" fill="#8c9296"/><path d="M52,198Q54,160 98,152L142,108Q150,100 164,100H248Q262,100 272,110L304,150Q346,156 350,184V206H52Z" fill="${o.body}" stroke="#39444a" stroke-width="3"/>`;
  b += `<path d="M52,206Q52,162 98,152H128V206Z" fill="${f}"/><path d="M290,206V148L304,150Q346,156 350,184V206Z" fill="${f}"/>`;
  if (o.roof) b += `<path d="M150,102Q156,98 164,98H248Q258,98 266,104L268,110H146Z" fill="${o.roof}" stroke="#39444a" stroke-width="2"/>`;
  b += `<path d="M150,150L172,116H204V150ZM212,150V116H246Q254,116 260,124L280,150Z" fill="#40525c"/>`;
  if (o.check) for (let i = 0; i < 19; i++) b += `<rect x="${62 + i * 15}" y="${i % 2 ? 176 : 169}" width="15" height="7" fill="${INK}"/>`;
  b += `<rect x="186" y="84" width="46" height="16" rx="4" fill="#fff" stroke="#39444a" stroke-width="2"/><text x="209" y="96" font-family="sans-serif" font-size="11" font-weight="700" text-anchor="middle" fill="${INK}">TAXI</text>`;
  for (const x of [112, 292]) b += `<circle cx="${x}" cy="208" r="27" fill="#22282b"/><circle cx="${x}" cy="208" r="13" fill="#aeb5b8"/>`;
  return svg(400, 300, b);
}

/* ---------- Aufnahmefahrzeug, gesehen von der Kamera auf dem Dach mit Blick nach unten ---------- */
export type CarSpec = {
  /** Autofarbe. Ohne Farbe ist nur der verpixelte Fleck zu sehen. */
  body?: string;
  /** hood: Blick nach vorne, trunk: Heck, tray: offene Ladefläche eines Pick-ups */
  part?: "hood" | "trunk" | "tray";
  bars?: { fill?: string; tape?: "front-right" | "back-right"; stripes?: boolean; stickers?: boolean; four?: boolean };
  mirrors?: { fill: string; round?: boolean };
  /** x in Prozent der Bildbreite, len in Pixeln, lean in Pixeln nach rechts */
  antenna?: { x: number; len: number; w?: number; lean?: number; tip?: string; tape?: boolean };
  snorkel?: { cap?: boolean };
  extra?: "tent" | "tricolore" | "brakelight" | "side-bar" | "tray-tape" | "camouflage" | "low" | "gen2" | "blurry" | "rift" | "ox" | "helmet";
  follow?: "police" | "car";
};
export function drawCar(o: CarSpec): string {
  const sky = "#c3d9e6", light = "#cfd5d7", part = o.part ?? "hood", x = o.extra;
  let b = `<rect width="400" height="92" fill="${sky}"/><rect y="92" width="400" height="208" fill="#b7bda6"/><path d="M176,92H224L470,300H-70Z" fill="#8f9598"/><path d="M198.5,92H201.5L206,130H194ZM193,146H207L213,190H187Z" fill="#eef0ee"/>`;
  if (x === "rift") b += `<path d="M0,0H400V40L262,46L240,30L120,44L98,58L0,52Z" fill="#aac8da"/><path d="M0,52L98,58L120,44L240,30L262,46L400,40" fill="none" stroke="#f4f8fa" stroke-width="5"/><path d="M168,0L176,37M300,0L292,44" stroke="#7fa3b8" stroke-width="3"/>`;
  if (x === "gen2") b += `<circle cx="312" cy="34" r="46" fill="#fff" opacity=".45"/><circle cx="312" cy="34" r="27" fill="#fff" opacity=".8"/>`;
  if (o.follow) {
    const police = o.follow === "police", c = police ? "#f2f3f1" : "#7f9b86";
    b += `<path d="M158,176V140Q160,130 166,128L174,108Q176,103 182,103H218Q224,103 226,108L234,128Q240,130 242,140V176Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/><path d="M174,128L180,110H220L226,128Z" fill="#40525c"/><rect x="162" y="136" width="13" height="8" rx="3" fill="#fff6d0"/><rect x="225" y="136" width="13" height="8" rx="3" fill="#fff6d0"/><path d="M162,176h14v9h-14zM224,176h14v9h-14z" fill="${INK}"/><rect x="182" y="146" width="36" height="9" fill="#5b666b"/>`;
    if (police) b += `<rect x="180" y="95" width="20" height="8" fill="#d21f26"/><rect x="200" y="95" width="20" height="8" fill="#1f56c9"/><rect x="158" y="160" width="84" height="8" fill="${SIGN_BLUE}"/>`;
  }
  /** Verpixelter Fleck unter der Kamera, wie ihn Google über das Auto legt. */
  const pixels = (x0: number, y0: number, w: number, h: number, tone: string[], r = 0) => {
    let g = `<clipPath id="px"><rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="${r}"/></clipPath><g clip-path="url(#px)">`;
    for (let j = 0; j * 20 < h; j++) for (let i = 0; i * 20 < w; i++) g += `<rect x="${x0 + i * 20}" y="${y0 + j * 20}" width="20.5" height="20.5" fill="${tone[(i * 5 + j * 3 + ((i * j) % 4)) % tone.length]}"/>`;
    return g + "</g>";
  };
  const greys = ["#6f767a", "#a9afb1", "#858c90", "#b9bec0", "#7a8185"];
  if (x === "ox") {
    b += `<path d="M120,300Q112,214 160,200H240Q288,214 280,300Z" fill="#8a5a3a"/><path d="M178,204Q170,170 184,152H216Q230,170 222,204Z" fill="#7a4d30"/><path d="M182,158Q146,154 138,118Q160,142 188,146ZM218,158Q254,154 262,118Q240,142 212,146Z" fill="#efe6d2" stroke="#6d5a41" stroke-width="2"/><path d="M180,166L160,176L178,180ZM220,166L240,176L222,180Z" fill="#6c4229"/><rect x="92" y="226" width="216" height="13" rx="5" fill="#a67c4c"/>`;
  } else if (x === "helmet") {
    b += `<path d="M118,206Q200,184 282,206" fill="none" stroke="${INK}" stroke-width="9"/><path d="M106,214L128,202M294,214L272,202" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><circle cx="118" cy="182" r="11" fill="#5b666b"/><circle cx="282" cy="182" r="11" fill="#5b666b"/><path d="M96,300Q104,262 150,254H250Q296,262 304,300Z" fill="#46606e"/><circle cx="200" cy="246" r="45" fill="#2b6cb0"/><path d="M163,222Q200,196 237,222" fill="none" stroke="#fff" stroke-width="6" opacity=".7"/>`;
  } else if (x === "low") {
    b += `<path d="M176,92H224L640,300H-240Z" fill="#8f9598"/><path d="M197,92H203L212,140H188Z" fill="#eef0ee"/>` + pixels(50, 176, 300, 140, greys, 70);
  } else if (x === "gen2") {
    b += `<defs><radialGradient id="g"><stop offset=".55" stop-color="#7d8386"/><stop offset="1" stop-color="#7d8386" stop-opacity="0"/></radialGradient></defs><ellipse cx="200" cy="292" rx="150" ry="82" fill="url(#g)"/>`;
  } else if (part === "tray") {
    const c = o.body ?? light;
    b += `<path d="M112,158H288L322,300H78Z" fill="${c}" stroke="#39444a" stroke-width="3"/><path d="M132,172H268L292,300H108Z" fill="${INK}" opacity=".42"/>`;
    for (let i = 0; i < 6; i++) b += `<path d="M${149 + i * 20.4},174L${130 + i * 28},300" stroke="${c}" stroke-width="4" opacity=".55"/>`;
    b += `<path d="M112,158H288L291,171H109Z" fill="${c}" stroke="#39444a" stroke-width="2"/><rect x="100" y="176" width="9" height="20" rx="3" fill="${SIGN_RED}"/><rect x="291" y="176" width="9" height="20" rx="3" fill="${SIGN_RED}"/>`;
    if (x === "tray-tape") b += `<path d="M176,155H224V174H176Z" fill="#15181a"/>`;
  } else if (o.body) {
    const c = o.body;
    b += part === "trunk"
      ? `<path d="M104,300L118,214Q122,196 142,194H258Q278,196 282,214L296,300Z" fill="${c}" stroke="#39444a" stroke-width="3"/><path d="M128,240Q200,226 272,240" fill="none" stroke="#39444a" stroke-width="2" opacity=".5"/>`
      : `<path d="M96,300L108,206Q114,168 150,162Q200,154 250,162Q286,168 292,206L304,300Z" fill="${c}" stroke="#39444a" stroke-width="3"/><path d="M146,180L134,268M254,180L266,268" stroke="#39444a" stroke-width="2" opacity=".4"/><path d="M118,268H282L296,300H104Z" fill="#40525c"/>`;
    if (x === "brakelight") b += `<rect x="158" y="206" width="84" height="8" rx="4" fill="#d21f26" stroke="#7d1216"/>`;
    if (x === "camouflage") b += `<g fill="#55603c"><path d="M124,196q26,-18 44,2t-18,22zM210,176q34,-6 42,14t-32,16zM166,226q32,-14 46,8t-30,16z"/></g><g fill="#c0a878"><path d="M186,186q20,-8 20,10t-22,6zM230,220q26,-10 34,8t-26,14zM118,236q20,-14 30,2t-18,16z"/></g>`;
    if (x === "tricolore") b += pixels(112, 172, 176, 92, ["#3a62b0", "#4a72bd", "#f0f1f1", "#ffffff", "#c9353c"], 20) + `<rect x="112" y="172" width="59" height="92" rx="14" fill="#3a62b0" opacity=".55"/><rect x="171" y="172" width="58" height="92" fill="#fff" opacity=".55"/><rect x="229" y="172" width="59" height="92" rx="14" fill="#c9353c" opacity=".55"/>`;
  } else b += pixels(120, 236, 160, 80, greys, 30);
  if (o.mirrors) for (const [mx, sx] of [[84, 1], [316, -1]]) b += `<path d="M${mx},200L${mx + sx * 30},208" stroke="#39444a" stroke-width="6"/><rect x="${mx - 19}" y="180" width="38" height="29" rx="${o.mirrors.round ? 14 : 3}" fill="${o.mirrors.fill}" stroke="#1c2226" stroke-width="3"/>`;
  if (x === "tent") b += `<path d="M84,300L98,238Q104,226 118,226H282Q296,226 302,238L316,300Z" fill="#2c3a58"/><path d="M98,238H302M150,226L140,300M250,226L260,300" stroke="#e58a2b" stroke-width="7"/><path d="M112,226Q200,196 288,226Z" fill="#3b4c70"/>`;
  if (o.bars) {
    const f = o.bars.fill ?? "#c7ccce", ys = o.bars.four ? [196, 222, 250, 280] : [218, 272];
    b += `<path d="M96,${ys[0] - 14}L74,300M304,${ys[0] - 14}L326,300" stroke="#5b666b" stroke-width="7"/>`;
    ys.forEach((y, i) => {
      const h = 11 + i * (o.bars!.four ? 1 : 4), w = 118 + (y - 190) * 0.36;
      b += `<rect x="${200 - w}" y="${y}" width="${w * 2}" height="${h}" rx="4" fill="${f}" stroke="#39444a" stroke-width="2"/>`;
      if (o.bars!.stripes) b += `<path d="M${200 - w * 0.62},${y}h34v${h}h-34zM${200 + w * 0.62 - 34},${y}h34v${h}h-34z" fill="#15181a"/>`;
      if ((o.bars!.tape === "front-right" && i === 0) || (o.bars!.tape === "back-right" && i === ys.length - 1)) b += `<rect x="${200 + w - 48}" y="${y - 3}" width="44" height="${h + 6}" rx="3" fill="#15181a"/>`;
      if (o.bars!.stickers) b += `<rect x="${i ? 200 + w - 46 : 200 - w + 16}" y="${y + 1}" width="30" height="${h - 2}" fill="#fff" stroke="#39444a"/>`;
    });
  }
  if (o.snorkel) b += `<path d="M292,214V96Q292,86 302,86H316" fill="none" stroke="${INK}" stroke-width="17" stroke-linejoin="round"/>` + (o.snorkel.cap ? `<ellipse cx="294" cy="82" rx="25" ry="13" fill="${INK}"/>` : `<rect x="306" y="74" width="16" height="25" rx="4" fill="${INK}"/>`);
  if (x === "side-bar") b += `<path d="M122,256L78,236" stroke="#23292c" stroke-width="10" stroke-linecap="round"/>`;
  if (o.antenna) {
    const a = o.antenna, ax = a.x * 4, y0 = o.body || part === "tray" ? 206 : 250, w = a.w ?? 4, tx = ax + (a.lean ?? 0), y1 = y0 - a.len;
    b += `<path d="M${ax - 9},${y0 + 5}h18l-4,-10h-10z" fill="${INK}"/><path d="M${ax},${y0}L${tx},${y1}" stroke="${INK}" stroke-width="${w}" stroke-linecap="round"/>`;
    if (w > 7) for (let i = 1; i < 6; i++) b += `<path d="M${ax - w / 2},${y0 - (a.len * i) / 6}h${w}" stroke="#7a8388" stroke-width="2"/>`;
    if (a.tip) b += `<path d="M${ax + (tx - ax) * 0.8},${y0 - a.len * 0.8}L${tx},${y1}" stroke="${INK}" stroke-width="${w + 6}" stroke-linecap="round"/><path d="M${ax + (tx - ax) * 0.85},${y0 - a.len * 0.85}L${tx},${y1}" stroke="${a.tip}" stroke-width="${w + 3}" stroke-linecap="round"/>`;
    if (a.tape) b += `<rect x="${(ax + tx) / 2 - 7}" y="${y0 - a.len / 2 - 11}" width="14" height="22" rx="3" fill="#e8e4d2" stroke="#6b6f66" stroke-width="1.5"/>`;
  }
  if (x === "blurry") b = `<filter id="f" x="0" y="0" width="100%" height="100%"><feGaussianBlur stdDeviation="4.5"/></filter><g filter="url(#f)">${b}<path d="M20,92V52L52,34L84,52V92ZM300,92V44H360V92Z" fill="#b08d72"/><rect width="400" height="300" fill="#fff6d8" opacity=".28"/></g>`;
  return svg(400, 300, b);
}

export const C = { INK, SIGN_RED, SIGN_BLUE, SIGN_YELLOW, WHITE, GREY };
