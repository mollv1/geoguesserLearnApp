import { expect, it } from "vitest";
import { distanceTo, pickTarget, type Point, type Target } from "../src/map/hit";

const square = (x: number, y: number, size: number): Point[] => [[x, y], [x + size, y], [x + size, y + size], [x, y + size]];
const a: Target = { code: "A", rings: [square(0, 0, 100)] }, b: Target = { code: "B", rings: [square(300, 0, 100)] };

it("trifft das Gebiet unter dem Finger", () => expect(pickTarget([50, 50], [b, a], 90)).toBe("A"));
it("nimmt neben allen Gebieten das nächste, aber nicht von weit weg", () => {
  expect(pickTarget([170, 50], [a, b], 90)).toBe("A");
  expect(pickTarget([230, 50], [a, b], 90)).toBe("B");
  expect(pickTarget([200, 300], [a, b], 90)).toBeNull();
  expect(pickTarget([150, 50], [a, b], 24)).toBeNull();
});
it("zieht einen kleinen Punkt dem Gebiet darunter vor, aber nur in seiner Nähe", () => {
  const dot: Target = { code: "P", rings: [], dot: [50, 50] };
  expect(pickTarget([60, 55], [a, dot], 90)).toBe("P");
  expect(pickTarget([80, 50], [a, dot], 90)).toBe("A");
  expect(pickTarget([100, 50], [dot], 90)).toBe("P");
});
it("zählt ein Loch nicht zur Fläche", () => {
  const rings = [square(0, 0, 100), square(40, 40, 20)];
  expect(distanceTo([50, 50], rings)).toBe(10);
  expect(distanceTo([10, 50], rings)).toBe(0);
});
