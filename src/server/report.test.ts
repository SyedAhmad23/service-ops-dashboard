import { expect, it } from "vitest";
import { createReport } from "./report";
import { createSeed } from "./seed";

const now = new Date("2026-01-15T12:00:00.000Z");
const { requests, providers } = createSeed(now);

it("puts every pending request in the group for how long it has waited", () => {
  const [first] = requests.filter((request) => request.status === "pending");
  if (!first) throw new Error("No pending request in the seed");
  const waiting = (minutes: number, status = first.status) => ({
    ...first,
    status,
    createdAt: new Date(now.getTime() - minutes * 60_000).toISOString(),
  });

  const { pendingByWait } = createReport(
    [119, 120, 359, 360, 719, 720, 5_000].map((m) => waiting(m)).concat(waiting(5, "cancelled")),
    providers,
    now,
  );
  expect(pendingByWait).toEqual({ under2h: 1, from2hTo6h: 2, from6hTo12h: 2, over12h: 2 });
});

it("counts the jobs of every provider, busiest first", () => {
  const report = createReport(requests, providers, now);
  const totals = report.providers.map(({ accepted, completed }) => accepted + completed);

  expect(report.providers).toHaveLength(6);
  expect(totals).toEqual([...totals].sort((a, b) => b - a));
  expect(report.providers.reduce((sum, { accepted }) => sum + accepted, 0)).toBe(8);
  expect(report.providers.reduce((sum, { completed }) => sum + completed, 0)).toBe(16);
});

it("includes a provider without any jobs", () => {
  expect(createReport([], providers.slice(0, 1), now).providers).toMatchObject([
    { accepted: 0, completed: 0 },
  ]);
});
