import { useQuery, type QueryClient } from "@tanstack/react-query";
import { callApi } from "@/lib/api-client";
import { providerKeys } from "@/lib/query-keys";
import { providerListResponseSchema, type ProviderListResponse } from "@/shared/provider";
import { keepNewest } from "./live-cache";

async function fetchProviders(
  client: QueryClient,
  signal: AbortSignal,
): Promise<ProviderListResponse> {
  const response = await callApi("/api/providers", { signal });
  const { items } = providerListResponseSchema.parse(await response.json());
  return { items: items.map((item) => keepNewest(client, item)) };
}

export function useProviders() {
  return useQuery({
    queryKey: providerKeys.all,
    queryFn: ({ client, signal }) => fetchProviders(client, signal),
  });
}
