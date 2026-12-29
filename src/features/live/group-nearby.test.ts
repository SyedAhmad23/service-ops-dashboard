import { expect, it } from "vitest";
import { groupNearby } from "./group-nearby";

const group = (points: [number, number][]) => groupNearby(points, ([x, y]) => ({ x, y }), 30);

it("keeps points apart when they don't cover each other", () => {
  expect(group([[0, 0], [30, 0], [0, 100]])).toEqual([[[0, 0]], [[30, 0]], [[0, 100]]]);
});

it("puts points that are close together in one group, and loses none", () => {
  expect(group([[0, 0], [200, 0], [10, 10], [205, 5], [0, 29]])).toEqual([
    [[0, 0], [10, 10], [0, 29]],
    [[200, 0], [205, 5]],
  ]);
});

it("handles no points", () => {
  expect(group([])).toEqual([]);
});
