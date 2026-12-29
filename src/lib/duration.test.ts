import { expect, it } from "vitest";
import { formatDuration } from "./duration";

it.each([
  [0, "0 min"],
  [51.6, "52 min"],
  [59.7, "1 hr"],
  [845, "14 hr 5 min"],
  [-2, "0 min"],
])("writes %s minutes as %s", (minutes, text) => {
  expect(formatDuration(minutes)).toBe(text);
});
