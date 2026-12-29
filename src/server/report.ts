import type { Provider } from "@/shared/provider";
import type { ReportResponse, WaitingGroup } from "@/shared/report";
import type { ServiceRequest } from "@/shared/service-request";

const HOUR = 3_600_000;

export function createReport(
  requests: ServiceRequest[],
  providers: Provider[],
  now: Date,
): ReportResponse {
  const pendingByWait = { under2h: 0, from2hTo6h: 0, from6hTo12h: 0, over12h: 0 };
  for (const request of requests) {
    if (request.status !== "pending") continue;
    pendingByWait[waitingGroup(now.getTime() - Date.parse(request.createdAt))] += 1;
  }

  const countJobs = (providerId: string, status: ServiceRequest["status"]) =>
    requests.filter((request) => request.providerId === providerId && request.status === status)
      .length;

  return {
    pendingByWait,
    providers: providers
      .map(({ id, name }) => ({
        id,
        name,
        accepted: countJobs(id, "accepted"),
        completed: countJobs(id, "completed"),
      }))
      .sort(
        (a, b) =>
          b.accepted + b.completed - (a.accepted + a.completed) || a.name.localeCompare(b.name),
      ),
  };
}

function waitingGroup(waitedMs: number): WaitingGroup {
  if (waitedMs < 2 * HOUR) return "under2h";
  if (waitedMs < 6 * HOUR) return "from2hTo6h";
  if (waitedMs < 12 * HOUR) return "from6hTo12h";
  return "over12h";
}
