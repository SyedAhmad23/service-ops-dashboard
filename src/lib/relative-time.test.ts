import { expect, it } from "vitest";
import { formatRelativeTime } from "./relative-time";

const now = Date.parse("2026-01-15T12:00:00.000Z");

it.each([
  ["2026-01-15T12:00:03.000Z", "just now"],
  ["2026-01-15T11:59:51.000Z", "just now"],
  ["2026-01-15T11:59:01.000Z", "59 sec ago"],
  ["2026-01-15T11:59:00.000Z", "1 min ago"],
  ["2026-01-15T11:00:01.000Z", "59 min ago"],
  ["2026-01-15T11:00:00.000Z", "1 hr ago"],
  ["2026-01-14T12:00:00.000Z", "1 day ago"],
  ["2026-01-12T12:00:00.000Z", "3 days ago"],
])("formats %s as %s", (time, expected) => {
  expect(formatRelativeTime(time, now)).toBe(expected);
});
