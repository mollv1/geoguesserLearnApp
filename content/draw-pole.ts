import { C } from "./draw";

/** Strommasten der übrigen Länder Europas. Eigene Zeichnungen, vereinfacht auf das, woran man sie erkennt. */
const CONC = "#b4b2a9", WOOD = "#7a5a3d", DARK = "#4f3524", STEEL = "#5d666a", SKY = "#d3e0e6", LINE = "#4a4f50", BROWN = "#7b4a35";
const times = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join("");
const rect = (x: number, y: number, w: number, h: number, fill: string, more = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${more}/>`;
const path = (d: string, w = 5, color = STEEL) => `<path d="${d}" stroke="${color}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const shaft = (fill: string, a = 11, z = 16, x = 200, top = 24) => `<path d="M${x - a},${top}L${x - z},276H${x + z}L${x + a},${top}Z" fill="${fill}" stroke="${LINE}" stroke-width="2"/>`;
/** Schräge Stütze rechts am Mast. */
const strut = (fill: string) => `<path d="M206,92L286,276H266L200,112Z" fill="${fill}" stroke="${LINE}" stroke-width="2"/>`;
const pin = (x: number, y: number) => rect(x - 4, y - 15, 8, 15, BROWN, 'rx="3"');
const wire = (y: number) => `<path d="M0,${y + 8}Q100,${y + 16} 200,${y}T400,${y + 8}" stroke="#2b3236" stroke-width="1.6" fill="none"/>`;
const arm = (y = 42, half = 58) => rect(200 - half, y, half * 2, 8, STEEL) + pin(200 - half + 6, y + 1) + pin(200, y + 1) + pin(200 + half - 6, y + 1);
const hook = (side: 1 | -1, y: number, reach = 24) => path(`M${200 + side * 10},${y}H${200 + side * reach}V${y - 14}`, 5) + rect(196 + side * reach, y - 28, 8, 15, BROWN, 'rx="3"');
const lamp = (y: number) => path(`M206,${y + 8}Q230,${y - 14} 262,${y - 6}`, 6) + rect(256, y - 12, 42, 12, "#c9ced0", `rx="5" stroke="${LINE}" stroke-width="1.5"`);
const holes = (n: number, from: number, gap: number, w: number, h: number) => times(n, (i) => rect(200 - w / 2 - i * 0.2, from + i * gap, w + i * 0.4, h, SKY, `rx="${Math.min(w, h) / 2.4}" stroke="#6c6c64"`));

const KINDS = {
  bulgaria: () => shaft(CONC, 9, 14) + hook(1, 48, 34) + hook(-1, 76, 34) + hook(1, 104, 34),
  latvia: () => shaft(WOOD, 8, 13) + hook(-1, 50) + hook(1, 70) + hook(-1, 90) + hook(1, 110),
  portugal: () => shaft(CONC, 13, 24) + times(5, (i) => rect(190 - i * 1.6, 66 + i * 41, 20 + i * 3.2, 33, "#85837b") + `<circle cx="200" cy="${82 + i * 41}" r="4" fill="${SKY}" stroke="${LINE}"/>`) + arm(),
  spain: () => shaft(CONC, 13, 24, 200, 40) + times(14, (i) => rect(191 - i * 0.6, 62 + i * 15, 18 + i * 1.2, 9, "#85837b")) + path("M142,60Q168,34 200,40Q232,34 258,60", 6) + pin(142, 58) + pin(200, 38) + pin(258, 58),
  italy: () => shaft(CONC, 8, 14, 200, 60) + `<path d="M150,24V58Q150,70 162,70H238Q250,70 250,58V24H240V54Q240,60 234,60H205V18H195V60H166Q160,60 160,54V24Z" fill="${CONC}" stroke="${LINE}" stroke-width="2"/>` + pin(155, 26) + pin(200, 20) + pin(245, 26),
  albania: () => shaft(CONC, 8, 14) + rect(138, 38, 124, 8, STEEL) + path("M146,46L198,98L254,46", 6) + pin(144, 39) + pin(200, 26) + pin(256, 39),
  double: () => shaft(CONC, 12, 17, 178) + shaft(CONC, 12, 17, 222) + rect(160, 92, 80, 8, STEEL) + rect(156, 170, 88, 8, STEEL) + rect(120, 36, 160, 8, STEEL) + pin(128, 37) + pin(200, 37) + pin(272, 37),
  square: () => strut(CONC) + shaft(CONC, 11, 15) + `<path d="M205,24L207,276" stroke="#8b897f" stroke-width="2"/>` + arm(42, 44),
  soviet: () => strut(CONC) + shaft(CONC, 11, 16) + `<path d="M186,206L184,276H216L214,206Z" fill="${C.WHITE}" stroke="${LINE}" stroke-width="1.5"/><path d="M247,206L278,276H266L238,206Z" fill="${C.WHITE}" stroke="${LINE}" stroke-width="1.5"/>` + arm(),
  lampTop: () => shaft(WOOD, 8, 13, 200, 30) + lamp(30) + rect(190, 24, 20, 7, "#22282b"),
  lampLow: () => shaft(WOOD, 8, 13, 200, 24) + lamp(66) + rect(189, 18, 22, 9, "#22282b", 'rx="2"'),
  hframe: () => shaft(WOOD, 7, 10, 140) + shaft(WOOD, 7, 10, 260) + rect(92, 48, 216, 10, WOOD, `stroke="${LINE}"`) + path("M144,62L256,150M256,62L144,150", 4, DARK) + [104, 200, 296].map((x) => rect(x - 4, 58, 8, 20, BROWN, 'rx="3"')).join(""),
  britain: () => shaft(WOOD, 9, 14) + arm() + times(9, (i) => path(i % 2 ? `M210,${92 + i * 14}H222` : `M190,${92 + i * 14}H178`, 3)) + `<rect x="188" y="222" width="24" height="24" fill="${C.SIGN_YELLOW}" stroke="${C.INK}" stroke-width="2"/><path d="M200,226L207,240H193Z" fill="none" stroke="${C.INK}" stroke-width="2"/>`,
  hanging: () => shaft("#a9b0b2", 7, 12, 200, 30) + path("M146,62V40H254V62M200,40V70", 6) + [146, 200, 254].map((x, i) => rect(x - 5, i === 1 ? 70 : 62, 10, 20, BROWN, 'rx="4"')).join(""),
  greekLamp: () => shaft(WOOD, 9, 14) + arm() + path("M208,104Q230,84 256,96", 5) + `<path d="M226,112Q256,80 286,112Z" fill="#e9ebe8" stroke="${LINE}" stroke-width="2"/><circle cx="256" cy="115" r="7" fill="#ffe9a0" stroke="${LINE}"/>`,
  metalHoles: () => `<path d="M186,24L172,276H228L214,24Z" fill="#a4adb1" stroke="${LINE}" stroke-width="2"/>` + times(7, (i) => `<rect x="${191 - i * 1.4}" y="${58 + i * 30}" width="${18 + i * 2.8}" height="22" rx="4" fill="${SKY}" stroke="#6c7478" stroke-width="1.5"/>`) + arm(38, 62),
  romania: () => shaft(CONC, 14, 24) + holes(8, 62, 23, 14, 16) + `<path d="M179,238L176,276H224L221,238Z" fill="${C.WHITE}" stroke="${LINE}" stroke-width="1.5"/>` + rect(181, 150, 38, 26, C.SIGN_YELLOW, `stroke="${C.INK}" stroke-width="2"`) + path("M202,153L195,164H204L198,174", 2.5, C.INK) + arm(),
  poland: () => shaft(CONC, 11, 18) + holes(9, 60, 18, 9, 12) + arm(),
  hungary: () => shaft(CONC, 11, 18) + holes(17, 58, 13, 8, 8.5) + arm(),
  andorra: () => shaft(CONC, 11, 16) + times(5, (i) => `<circle cx="200" cy="${66 + i * 14}" r="3.6" fill="${SKY}" stroke="${LINE}" stroke-width="1.5"/>`) + arm(),
  sticker: () => shaft(WOOD, 9, 14) + arm(46, 48) + rect(191, 150, 18, 28, C.WHITE, `rx="2" stroke="${LINE}" stroke-width="1.5"`) + path("M195,158H205M195,164H205M195,170H202", 2, C.INK),
  footing: () => `<path d="M191,24L189,238H211L209,24Z" fill="${WOOD}" stroke="${LINE}" stroke-width="2"/><path d="M212,176H234L238,276H210Z" fill="${CONC}" stroke="${LINE}" stroke-width="2"/>` + path("M185,190H238M185,222H240", 5, "#3d4346") + arm(),
  malta: () => shaft(WOOD, 5, 8) + rect(192, 34, 16, 12, STEEL) + [52, 60, 74, 90].map((y, i) => `<path d="M0,${y - 14}Q100,${y + 34} 200,${36 + i * 5}Q300,${y + 44 + i * 6} 400,${y - 20 + i * 5}" stroke="#2b3236" stroke-width="1.6" fill="none"/>`).join("") + times(3, (r) => times(11, (i) => rect(-20 + i * 40 + (r % 2) * 18, 214 + r * 20, 38, 19, ["#d8c79c", "#cdb988", "#e0d1a9"][(i + r) % 3]!, 'rx="4" stroke="#9c8a5c" stroke-width="1"'))),
};
export type EuroPole = keyof typeof KINDS;

export function drawEuroPole(kind: EuroPole): string {
  const wired = kind !== "lampTop" && kind !== "lampLow";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">${rect(0, 0, 400, 250, SKY)}${rect(0, 250, 400, 50, "#a9b79b")}${wired ? wire(kind === "hframe" ? 80 : 32) : ""}${KINDS[kind]()}</svg>`;
}
