/** Eigene Zeichnungen für Kilometersteine und einige Schilder. */
import { C } from "./draw";

const { INK, WHITE, SIGN_BLUE, SIGN_YELLOW, SIGN_RED } = C;
const LINE = "#39444a", RED = "#c3222b", GREEN = "#1f7a45", GREY = "#b9bab2";
const rect = (x: number, y: number, w: number, h: number, fill: string, more = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${more}/>`;
const edge = `stroke="${LINE}" stroke-width="2.5"`;
const word = (s: string, y: number, size = 24, fill: string = INK, x = 200) => `<text x="${x}" y="${y}" font-family="Overpass,'Noto Sans',sans-serif" font-weight="800" font-size="${size}" text-anchor="middle" fill="${fill}">${s}</text>`;
const scene = (b: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">${rect(0, 0, 400, 215, "#d3e0e6")}${rect(0, 215, 400, 85, "#a9b79b")}${b}</svg>`;

const round = "M140,262V110A60,60 0 0 1 260,110V262Z";
const slab = (cap: string, o: { base?: string; nr?: string; ink?: string } = {}) => `<path d="${round}" fill="${WHITE}"/><path d="M140,122V110A60,60 0 0 1 260,110V122Z" fill="${cap}"/>${o.base ? rect(140, 226, 120, 36, o.base) : ""}<path d="${round}" fill="none" ${edge}/>${word(o.nr ?? "47", 104, 30, o.ink ?? WHITE)}${word("12 km", 170)}${word("85 km", 206)}`;
const post = (top: number, w: number, fill: string) => rect(200 - w / 2, top, w, 262 - top, fill, edge);
const diamondCheck = () => {
  let b = "";
  for (let y = 0; y < 4; y++) for (let x = 0; x < 8; x++) b += rect(80 + x * 30, 60 + y * 30, 30, 30, (x + y) % 2 ? INK : SIGN_YELLOW);
  return b;
};

const KINDS = {
  red: () => slab(RED),
  "red-foot": () => slab(RED, { base: RED }),
  yellow: () => slab("#f0b21c", { ink: INK }),
  french: () => slab("#f0b21c", { ink: INK, nr: "D 28" }),
  thai: () => `<path d="M128,262V92L172,66L172,262Z" fill="#dcdcd6" ${edge}/><path d="M172,262V66H250V262Z" fill="${WHITE}" ${edge}/><circle cx="211" cy="108" r="24" fill="none" stroke="${INK}" stroke-width="3"/><path d="M194,104Q211,92 228,104L219,108L211,124L203,108Z" fill="${INK}"/>${word("33", 168, 30, INK, 211)}${word("121", 206, 30, INK, 211)}${word("25", 160, 22, INK, 150)}`,
  malay: () => `<path d="M164,262V52L236,72V262Z" fill="${WHITE}" ${edge}/><path d="M182,80H218L230,94L218,108H182L170,94Z" fill="${SIGN_YELLOW}" stroke="${INK}" stroke-width="2.5"/>${word("34", 101, 18)}${[120, 150, 180, 210].map((y, i) => rect(167, y, 66, 25, SIGN_BLUE) + word(["KAJANG", "11", "SEMENYIH", "3"][i]!, y + 18, i % 2 ? 18 : 12, WHITE)).join("")}`,
  portugal: () => `<path d="${round}" fill="${WHITE}" ${edge}/>${rect(140, 116, 120, 7, INK)}${rect(140, 176, 120, 7, INK)}${word("N 114", 160, 30)}${word("86", 228, 38)}`,
  indonesia: () => `<path d="M150,262V96L200,62L250,96V262Z" fill="#f2c21d" ${edge}/><path d="M200,62V262" stroke="${LINE}" stroke-width="2.5"/><path d="M200,62L250,96V262H200Z" fill="#d9a90f"/><path d="M164,104L236,104L228,134H172Z" fill="${WHITE}" ${edge}/>${word("47", 128, 22)}${word("6", 184, 28, INK, 174)}${word("14", 184, 28, INK, 226)}`,
  peru: () => post(80, 54, WHITE) + rect(173, 80, 54, 40, INK) + rect(173, 222, 54, 40, INK) + word("48", 180, 30),
  colombia: () => post(34, 58, GREEN) + word("PR", 66, 24, WHITE) + word("55", 104, 30, WHITE) + word("0", 150, 24, WHITE),
  "colombia-stone": () => `<path d="M150,262V92Q150,78 164,78H236Q250,78 250,92V262Z" fill="${WHITE}" ${edge}/>${rect(151, 112, 98, 7, INK)}${rect(151, 176, 98, 7, INK)}${rect(151, 252, 98, 9, INK)}${word("2", 160, 40)}${word("55CN", 212, 26)}${word("03", 242, 26)}`,
  hungary: () => `<path d="M178,262V70Q200,56 222,70V262Z" fill="${GREEN}" ${edge}/>${word("7", 106, 22, WHITE)}${word("84", 140, 26, WHITE)}`,
  baltic: () => rect(194, 120, 12, 142, "#8b9498") + `<rect x="154" y="62" width="92" height="70" rx="6" fill="${SIGN_BLUE}" stroke="${WHITE}" stroke-width="4"/>` + word("47", 111, 40, WHITE),
  mexico: () => post(60, 82, WHITE) + `<rect x="167" y="70" width="66" height="182" fill="none" stroke="${INK}" stroke-width="4"/>` + word("km", 112, 24) + word("214", 160, 30),
  ceylon: () => post(40, 74, WHITE) + word("8", 88, 36) + word("km", 116, 18) + rect(174, 134, 52, 42, INK) + word("B147", 162, 19, SIGN_YELLOW) + rect(163, 224, 74, 38, INK),
  check: () => rect(120, 180, 9, 86, "#8b9498") + rect(271, 180, 9, 86, "#8b9498") + diamondCheck() + `<rect x="80" y="60" width="240" height="120" fill="none" stroke="${INK}" stroke-width="4"/>`,
  block: () => rect(193, 118, 14, 110, "#5b6468") + `<rect x="144" y="26" width="112" height="112" transform="rotate(45 200 82)" fill="${SIGN_YELLOW}" stroke="${INK}" stroke-width="5"/><path d="M186,112C186,82 216,88 212,52" fill="none" stroke="${INK}" stroke-width="10"/><path d="M168,270L174,220H226L232,270Z" fill="${GREY}" ${edge}/>`,
  town: () => rect(112, 210, 9, 66, "#8b9498") + rect(279, 210, 9, 66, "#8b9498") + `<rect x="70" y="36" width="260" height="176" rx="8" fill="${SIGN_YELLOW}" stroke="${INK}" stroke-width="4"/><path d="M92,112V84H112V68L124,54L136,68V84H156V74H178V92H200V112Z" fill="${INK}"/><circle cx="272" cy="86" r="32" fill="${WHITE}" stroke="${SIGN_RED}" stroke-width="10"/>${word("50", 96, 28, INK, 272)}${word("DEVA", 174, 40)}`,
  sticker: () => `<path d="M186,14L180,266H220L214,14Z" fill="#a9aca6" ${edge}/>${[0, 1].map((i) => rect(183, 146 + i * 30, 34, 24, INK) + rect(189, 152 + i * 30, 22, 4, WHITE) + rect(189, 160 + i * 30, 14, 4, WHITE)).join("")}`,
  lamp: () => `<path d="M194,262V54Q194,34 216,34H282" fill="none" stroke="#9aa3a6" stroke-width="11"/><path d="M262,26H318L312,42H262Z" fill="#6d777b"/>${[0, 1, 2, 3, 4, 5].map((i) => rect(185, 160 + i * 17, 18, 17, i % 2 ? INK : RED)).join("")}`,
};
export type StoneKind = keyof typeof KINDS;
export const drawStoneKind = (kind: StoneKind): string => scene(KINDS[kind]());
