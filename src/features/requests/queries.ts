import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { keepNewest } from "@/features/live/live-cache";
import { ApiRequestError, callApi } from "@/lib/api-client";
import { requestKeys } from "@/lib/query-keys";
import {
  requestListResponseSchema,
  serviceRequestSchema,
  type RequestListQuery,
  type RequestListResponse,
  type ServiceRequest,
} from "@/shared/service-request";
import { toSearchParams } from "./list-query";

async function fetchRequestList(
  client: QueryClient,
  query: RequestListQuery,
  signal: AbortSignal,
): Promise<RequestListResponse> {
  const response = await callApi(`/api/requests?${toSearchParams(query)}`, { signal });
  const list = requestListResponseSchema.parse(await response.json());
  return { ...list, items: list.items.map((item) => keepNewest(client, item)) };
}

async function fetchRequest(
  client: QueryClient,
  id: string,
  signal: AbortSignal,
): Promise<ServiceRequest> {
  const response = await callApi(`/api/requests/${encodeURIComponent(id)}`, { signal });
  return keepNewest(client, serviceRequestSchema.parse(await response.json()));
}

async function cancelRequest(id: string): Promise<ServiceRequest> {
  const response = await callApi(`/api/requests/${id}/cancel`, { method: "POST" });
  return serviceRequestSchema.parse(await response.json());
}

async function exportRequests(query: RequestListQuery): Promise<Blob> {
  const response = await callApi(`/api/requests/export?${toSearchParams(query)}`);
  return response.blob();
}

export function useRequestList(query: RequestListQuery) {
  return useQuery({
    queryKey: requestKeys.list(query),
    queryFn: ({ client, signal }) => fetchRequestList(client, query, signal),
    placeholderData: keepPreviousData,
  });
}

export function useRequest(id: string) {
  return useQuery({
    queryKey: requestKeys.details(id),
    queryFn: ({ client, signal }) => fetchRequest(client, id, signal),
  });
}

export function useCancelRequest(id: string) {
  const queryClient = useQueryClient();
  // Covers the details, every cached list page and the counts, which come with the list.
  const refreshRequests = () => queryClient.invalidateQueries({ queryKey: requestKeys.all });

  return useMutation({
    mutationFn: () => cancelRequest(id),
    onSuccess: (cancelled) => {
      queryClient.setQueryData(requestKeys.details(id), keepNewest(queryClient, cancelled));
      void refreshRequests();
    },
    onError: (error) => {
      if (isNoLongerPending(error)) void refreshRequests();
    },
  });
}

export function useExportRequests() {
  return useMutation({ mutationFn: exportRequests });
}

export function isNoLongerPending(error: Error | null): boolean {
  return error instanceof ApiRequestError && error.code === "REQUEST_NOT_PENDING";
}
