import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

type Ring = [number, number][];
const inside = (x: number, y: number, ring: Ring) => ring.reduce((odd, [ax, ay], i) => { const [bx, by] = ring[(i + 1) % ring.length]!; return ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !odd : odd; }, false);
const covers = (polys: Ring[][], x: number, y: number) => polys.some((rings) => rings.filter((r) => inside(x, y, r)).length % 2 === 1);
/** Ein Punkt im Innern: Mitte der breitesten Stelle auf halber Höhe, nie in einem Loch. */
const middle = (rings: Ring[]): [number, number] => {
  const ys = rings[0]!.map((p) => p[1]), y = (Math.min(...ys) + Math.max(...ys)) / 2 + 1e-5;
  const xs = rings.flatMap((ring) => ring.flatMap(([ax, ay], i) => { const [bx, by] = ring[(i + 1) % ring.length]!; return ay > y !== by > y ? [((bx - ax) * (y - ay)) / (by - ay) + ax] : []; })).sort((a, b) => a - b);
  let best: [number, number] = [0, 0];
  for (let i = 0; i + 1 < xs.length; i += 2) if (xs[i + 1]! - xs[i]! > best[1] - best[0]) best = [xs[i]!, xs[i + 1]!];
  return [(best[0] + best[1]) / 2, y];
};

it("kein Gebiet wird von einem anderen zugedeckt (St. Gallen umschliesst Appenzell, Brandenburg umschliesst Berlin)", () => {
  const wrong: string[] = [];
  for (const file of readdirSync("content/regions")) {
    const shapes = JSON.parse(readFileSync(`content/regions/${file}`, "utf8")) as { code: string; polys: Ring[][] }[];
    for (const s of shapes) {
      const [x, y] = middle(s.polys[0]!);
      for (const o of shapes) if (o !== s && covers(o.polys, x, y)) wrong.push(`${s.code} unter ${o.code}`);
    }
  }
  expect(wrong).toEqual([]);
});
