import type { QueryClient } from "@tanstack/react-query";
import { providerKeys, requestKeys } from "@/lib/query-keys";
import type { LiveEvent } from "@/shared/live-event";
import type { Provider, ProviderListResponse } from "@/shared/provider";
import type { RequestListResponse, ServiceRequest } from "@/shared/service-request";
import { EMPTY_LIVE_STATE, receiveEvent, withLiveChanges, type LiveState } from "./live-state";

const liveStates = new WeakMap<QueryClient, LiveState>();

/** Every API response goes through this before it is cached, so a slow one can't undo a live change. */
export function keepNewest<T extends ServiceRequest | Provider>(client: QueryClient, item: T): T {
  return withLiveChanges(item, liveStates.get(client) ?? EMPTY_LIVE_STATE);
}

/** Puts an event into the cached data. Returns false when the event was ignored. */
export function applyLiveEvent(client: QueryClient, event: LiveEvent): boolean {
  const { state, isAccepted } = receiveEvent(liveStates.get(client) ?? EMPTY_LIVE_STATE, event);
  liveStates.set(client, state);
  if (!isAccepted) return false;

  if (event.type === "provider.updated") {
    client.setQueryData<ProviderListResponse>(
      providerKeys.all,
      (data) => data && { items: data.items.map((item) => keepNewest(client, item)) },
    );
  } else {
    client.setQueriesData<RequestListResponse>(
      { queryKey: requestKeys.lists },
      (data) => data && { ...data, items: data.items.map((item) => keepNewest(client, item)) },
    );
    client.setQueryData<ServiceRequest>(
      requestKeys.details(event.entityId),
      (data) => data && keepNewest(client, data),
    );
  }
  return true;
}
