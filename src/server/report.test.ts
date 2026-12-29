import { expect, it } from "vitest";
import type { ServiceRequest } from "@/shared/service-request";
import { createReport } from "./report";
import { createSeed } from "./seed";

const now = new Date("2026-01-15T13:30:00.000Z");
const { requests, providers } = createSeed(now);
const [template] = requests;

function request(minutesAgo: number, changes: Partial<ServiceRequest> = {}): ServiceRequest {
  if (!template) throw new Error("The seed is empty");
  const createdAt = new Date(now.getTime() - minutesAgo * 60_000).toISOString();
  return { ...template, status: "pending", createdAt, updatedAt: createdAt, ...changes };
}

it("lists the five oldest pending requests first, and averages every pending wait", () => {
  const waits = [10, 60, 50, 40, 30, 20].map((minutes) => request(minutes, { id: `REQ-20${minutes}` }));
  const report = createReport([...waits, request(500, { status: "accepted" })], [], now);

  expect(report.longestWaiting.map(({ id }) => id)).toEqual([
    "REQ-2060",
    "REQ-2050",
    "REQ-2040",
    "REQ-2030",
    "REQ-2020",
  ]);
  expect(report.summary).toMatchObject({ pending: 6, averageWaitMinutes: 35 });
});

it("puts each request in the 2 hours it was created in, and leaves out older ones", () => {
  // The running period started at 12:00, 90 minutes ago. The oldest one started 22 hours earlier.
  const report = createReport(
    [
      request(0),
      request(90, { status: "completed" }),
      request(91, { status: "accepted" }),
      request(90 + 22 * 60, { status: "cancelled" }),
      request(91 + 22 * 60),
    ],
    [],
    now,
  );
  const empty = { pending: 0, accepted: 0, finished: 0 };

  expect(report.periods).toHaveLength(12);
  expect(report.periods[11]).toEqual({
    ...empty,
    start: "2026-01-15T12:00:00.000Z",
    pending: 1,
    finished: 1,
  });
  expect(report.periods[10]).toMatchObject({ ...empty, accepted: 1 });
  expect(report.periods[0]).toEqual({
    ...empty,
    start: "2026-01-14T14:00:00.000Z",
    finished: 1,
  });
});

it("counts every request in the seed once", () => {
  const { summary, periods } = createReport(requests, providers, now);
  const inPeriods = periods.map((p) => p.pending + p.accepted + p.finished);

  expect(summary).toMatchObject({ pending: 16, completed: 16, cancelled: 8 });
  expect(inPeriods.reduce((sum, count) => sum + count, 0)).toBe(48);
});

it("shows the jobs and average completion time of every provider, busiest first", () => {
  const [first, second, third] = providers;
  if (!first || !second || !third) throw new Error("Missing seed providers");
  const job = (providerId: string, minutes: number) =>
    request(minutes, { providerId, status: "completed", updatedAt: now.toISOString() });

  const report = createReport(
    [
      job(first.id, 30),
      job(second.id, 40),
      job(second.id, 60),
      request(5, { providerId: second.id, status: "accepted" }),
    ],
    [first, second, third],
    now,
  );
  expect(report.providers).toMatchObject([
    { id: second.id, accepted: 1, completed: 2, averageCompletionMinutes: 50 },
    { id: first.id, accepted: 0, completed: 1, averageCompletionMinutes: 30 },
    { id: third.id, accepted: 0, completed: 0, averageCompletionMinutes: null },
  ]);
});
