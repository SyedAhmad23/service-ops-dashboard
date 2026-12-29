import type {
  RequestListQuery,
  RequestListResponse,
  RequestStatus,
  ServiceRequest,
} from "@/shared/service-request";
import { REQUEST_STATUSES } from "@/shared/service-request";

export function listRequests(
  requests: ServiceRequest[],
  query: RequestListQuery,
): RequestListResponse {
  const matches = findRequests(requests, query);
  const start = (query.page - 1) * query.pageSize;

  return {
    items: matches.slice(start, start + query.pageSize),
    pagination: {
      page: query.page,
      pageSize: query.pageSize,
      totalItems: matches.length,
      totalPages: Math.max(1, Math.ceil(matches.length / query.pageSize)),
    },
    counts: countByStatus(requests),
  };
}

/** Every request that matches the filters, in order, without paging. */
export function findRequests(
  requests: ServiceRequest[],
  query: Omit<RequestListQuery, "page" | "pageSize">,
): ServiceRequest[] {
  return requests
    .filter((request) => !query.status || request.status === query.status)
    .filter((request) => matchesSearch(request, query.search))
    .sort((a, b) => compareRequests(a, b, query));
}

function matchesSearch(request: ServiceRequest, search: string): boolean {
  const term = search.toLowerCase();
  return [request.id, request.customer, request.providerName ?? ""].some((value) =>
    value.toLowerCase().includes(term),
  );
}

function compareRequests(
  a: ServiceRequest,
  b: ServiceRequest,
  { sort, order }: Pick<RequestListQuery, "sort" | "order">,
): number {
  const direction = order === "asc" ? 1 : -1;
  // Equal values fall back to the ID, so rows never swap between pages.
  return compareField(a, b, sort, direction) || a.id.localeCompare(b.id);
}

function compareField(
  a: ServiceRequest,
  b: ServiceRequest,
  sort: RequestListQuery["sort"],
  direction: 1 | -1,
): number {
  switch (sort) {
    case "status":
      return (
        direction * (REQUEST_STATUSES.indexOf(a.status) - REQUEST_STATUSES.indexOf(b.status))
      );
    case "provider":
      // Unassigned requests go last in both directions.
      if (a.providerName === null || b.providerName === null) {
        return Number(a.providerName === null) - Number(b.providerName === null);
      }
      return direction * a.providerName.localeCompare(b.providerName);
    default:
      return direction * a[sort].localeCompare(b[sort]);
  }
}

function countByStatus(requests: ServiceRequest[]): Record<RequestStatus, number> {
  const counts = { pending: 0, accepted: 0, completed: 0, cancelled: 0 };
  for (const request of requests) counts[request.status] += 1;
  return counts;
}
