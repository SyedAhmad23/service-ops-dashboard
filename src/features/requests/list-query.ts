import {
  requestListQuerySchema,
  type RequestListQuery,
  type RequestStatus,
} from "@/shared/service-request";

export const DEFAULT_LIST_QUERY = requestListQuerySchema.parse({});

/** Reads the list query from the URL. A value that is not valid falls back to its default. */
export function readListQuery(searchParams: URLSearchParams): RequestListQuery {
  const values = Object.fromEntries(searchParams);
  const result = requestListQuerySchema.safeParse(values);
  if (result.success) return result.data;

  for (const issue of result.error.issues) delete values[String(issue.path[0])];
  return requestListQuerySchema.parse(values);
}

export function toSearchParams(query: RequestListQuery): URLSearchParams {
  const params = new URLSearchParams();
  for (const key of requestListQuerySchema.keyof().options) {
    const value = query[key];
    if (value !== undefined && value !== DEFAULT_LIST_QUERY[key]) params.set(key, String(value));
  }
  return params;
}

/** Changes the list query in the URL. Anything other than a page change goes back to page 1. */
export function changeListQuery(
  changes: Partial<RequestListQuery>,
  history: "push" | "replace" = "push",
): void {
  const current = readListQuery(new URLSearchParams(window.location.search));
  const params = toSearchParams({ ...current, page: 1, ...changes });
  const url = params.size > 0 ? `?${params}` : window.location.pathname;
  window.history[history === "push" ? "pushState" : "replaceState"](null, "", url);
}

export function toggleStatusFilter(status: RequestStatus, current?: RequestStatus): void {
  changeListQuery({ status: status === current ? undefined : status });
}

export function clearFilters(): void {
  changeListQuery({ search: "", status: undefined });
}
