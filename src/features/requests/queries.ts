import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { callApi } from "@/lib/api-client";
import {
  requestListResponseSchema,
  type RequestListQuery,
  type RequestListResponse,
} from "@/shared/service-request";
import { toSearchParams } from "./list-query";

async function fetchRequestList(
  query: RequestListQuery,
  signal: AbortSignal,
): Promise<RequestListResponse> {
  const response = await callApi(`/api/requests?${toSearchParams(query)}`, { signal });
  return requestListResponseSchema.parse(await response.json());
}

export function useRequestList(query: RequestListQuery) {
  return useQuery({
    queryKey: ["requests", "list", query],
    queryFn: ({ signal }) => fetchRequestList(query, signal),
    placeholderData: keepPreviousData,
  });
}
