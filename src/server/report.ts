import type { Provider } from "@/shared/provider";
import type { ReportPeriod, ReportResponse } from "@/shared/report";
import type { ServiceRequest } from "@/shared/service-request";

const MINUTE = 60_000;
const PERIOD = 2 * 60 * MINUTE;
const PERIOD_COUNT = 12;
const LONGEST_WAITING_COUNT = 5;

export function createReport(
  requests: ServiceRequest[],
  providers: Provider[],
  now: Date,
): ReportResponse {
  const pending = requests
    .filter((request) => request.status === "pending")
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
  const completed = requests.filter((request) => request.status === "completed");

  return {
    summary: {
      pending: pending.length,
      completed: completed.length,
      cancelled: requests.filter((request) => request.status === "cancelled").length,
      averageWaitMinutes: averageMinutes(
        pending.map((request) => now.getTime() - Date.parse(request.createdAt)),
      ),
      averageCompletionMinutes: averageCompletion(completed),
    },
    longestWaiting: pending
      .slice(0, LONGEST_WAITING_COUNT)
      .map(({ id, customer, createdAt }) => ({ id, customer, createdAt })),
    periods: countByPeriod(requests, now),
    providers: providers
      .map(({ id, name }) => {
        const own = requests.filter((request) => request.providerId === id);
        const done = own.filter((request) => request.status === "completed");
        return {
          id,
          name,
          accepted: own.filter((request) => request.status === "accepted").length,
          completed: done.length,
          averageCompletionMinutes: averageCompletion(done),
        };
      })
      .sort(
        (a, b) =>
          b.accepted + b.completed - (a.accepted + a.completed) || a.name.localeCompare(b.name),
      ),
  };
}

/** The last 12 periods of 2 hours, starting on even UTC hours. The newest one is still running. */
function countByPeriod(requests: ServiceRequest[], now: Date): ReportPeriod[] {
  const newestStart = Math.floor(now.getTime() / PERIOD) * PERIOD;
  const oldestStart = newestStart - (PERIOD_COUNT - 1) * PERIOD;
  const periods = Array.from({ length: PERIOD_COUNT }, (_, index) => ({
    start: new Date(oldestStart + index * PERIOD).toISOString(),
    pending: 0,
    accepted: 0,
    finished: 0,
  }));

  for (const { createdAt, status } of requests) {
    const period = periods[Math.floor((Date.parse(createdAt) - oldestStart) / PERIOD)];
    if (!period) continue;
    period[status === "completed" || status === "cancelled" ? "finished" : status] += 1;
  }
  return periods;
}

/** A completed request never changes again, so its last update is when it was completed. */
function averageCompletion(completed: ServiceRequest[]): number | null {
  return averageMinutes(
    completed.map(({ createdAt, updatedAt }) => Date.parse(updatedAt) - Date.parse(createdAt)),
  );
}

function averageMinutes(durations: number[]): number | null {
  if (durations.length === 0) return null;
  return durations.reduce((sum, ms) => sum + ms, 0) / durations.length / MINUTE;
}
