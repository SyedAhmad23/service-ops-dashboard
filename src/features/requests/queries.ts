import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiRequestError, callApi } from "@/lib/api-client";
import {
  requestListResponseSchema,
  serviceRequestSchema,
  type RequestListQuery,
  type RequestListResponse,
  type ServiceRequest,
} from "@/shared/service-request";
import { toSearchParams } from "./list-query";

const requestKeys = {
  all: ["requests"],
  list: (query: RequestListQuery) => ["requests", "list", query],
  details: (id: string) => ["requests", "details", id],
};

async function fetchRequestList(
  query: RequestListQuery,
  signal: AbortSignal,
): Promise<RequestListResponse> {
  const response = await callApi(`/api/requests?${toSearchParams(query)}`, { signal });
  return requestListResponseSchema.parse(await response.json());
}

async function fetchRequest(id: string, signal: AbortSignal): Promise<ServiceRequest> {
  const response = await callApi(`/api/requests/${encodeURIComponent(id)}`, { signal });
  return serviceRequestSchema.parse(await response.json());
}

async function cancelRequest(id: string): Promise<ServiceRequest> {
  const response = await callApi(`/api/requests/${id}/cancel`, { method: "POST" });
  return serviceRequestSchema.parse(await response.json());
}

export function useRequestList(query: RequestListQuery) {
  return useQuery({
    queryKey: requestKeys.list(query),
    queryFn: ({ signal }) => fetchRequestList(query, signal),
    placeholderData: keepPreviousData,
  });
}

export function useRequest(id: string) {
  return useQuery({
    queryKey: requestKeys.details(id),
    queryFn: ({ signal }) => fetchRequest(id, signal),
  });
}

export function useCancelRequest(id: string) {
  const queryClient = useQueryClient();
  // Covers the details, every cached list page and the counts, which come with the list.
  const refreshRequests = () => queryClient.invalidateQueries({ queryKey: requestKeys.all });

  return useMutation({
    mutationFn: () => cancelRequest(id),
    onSuccess: (cancelled) => {
      queryClient.setQueryData(requestKeys.details(id), cancelled);
      void refreshRequests();
    },
    onError: (error) => {
      if (isNoLongerPending(error)) void refreshRequests();
    },
  });
}

export function isNoLongerPending(error: Error | null): boolean {
  return error instanceof ApiRequestError && error.code === "REQUEST_NOT_PENDING";
}
