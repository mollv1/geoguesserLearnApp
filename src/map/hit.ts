export type Point = [number, number];
/** Alles in Bildschirmpunkten. dot: gezeichneter Punkt eines kleinen Gebiets, falls es einen hat. */
export type Target = { code: string; rings: Point[][]; dot?: Point };

/** Abstand vom Tipp zur Fläche, 0 im Innern. Ein Loch gehört nicht zur Fläche. */
export function distanceTo([x, y]: Point, rings: Point[][]): number {
  let inside = false, best = Infinity;
  for (const ring of rings) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[i], [bx, by] = ring[j], dx = bx - ax, dy = by - ay;
    if (ay > y !== by > y && x < (dx * (y - ay)) / dy + ax) inside = !inside;
    const len = dx * dx + dy * dy, s = len ? Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / len)) : 0;
    best = Math.min(best, Math.hypot(ax + s * dx - x, ay + s * dy - y));
  }
  return inside ? 0 : best;
}

/** So nahe an einem Punkt gilt der Tipp dem Punkt, auch wenn er in einem anderen Gebiet landet. */
const DOT = 16;

/** Das Gebiet unter dem Finger, sonst das nächste bis zum Abstand reach. */
export function pickTarget(at: Point, targets: Target[], reach: number): string | null {
  const dots = targets.filter((t) => t.dot).map((t) => ({ code: t.code, d: Math.hypot(t.dot![0] - at[0], t.dot![1] - at[1]) })).sort((a, b) => a.d - b.d);
  if (dots.length && dots[0].d <= DOT) return dots[0].code;
  let best: string | null = null, dist = reach;
  for (const t of targets) {
    const d = Math.min(distanceTo(at, t.rings), t.dot ? Math.hypot(t.dot[0] - at[0], t.dot[1] - at[1]) - 7 : Infinity);
    if (d === 0) return t.code;
    if (d <= dist) { dist = d; best = t.code; }
  }
  return best;
}
