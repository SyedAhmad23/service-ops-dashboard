import type { LiveEvent } from "@/shared/live-event";
import type { Provider } from "@/shared/provider";
import type { ServiceRequest } from "@/shared/service-request";

const MAX_SEEN_IDS = 200;

export type LiveState = {
  seenEventIds: readonly string[];
  latestByEntity: ReadonlyMap<string, LiveEvent>;
};

export const EMPTY_LIVE_STATE: LiveState = { seenEventIds: [], latestByEntity: new Map() };

/**
 * Decides whether an event counts. Two rules:
 * 1. An event ID we have already seen is a duplicate.
 * 2. A version that is not newer than the latest one for that entity arrived out of order.
 */
export function receiveEvent(
  state: LiveState,
  event: LiveEvent,
): { state: LiveState; isAccepted: boolean } {
  if (state.seenEventIds.includes(event.eventId)) return { state, isAccepted: false };
  const seenEventIds = [...state.seenEventIds, event.eventId].slice(-MAX_SEEN_IDS);

  const latest = state.latestByEntity.get(event.entityId);
  if (latest && event.version <= latest.version) {
    return { state: { ...state, seenEventIds }, isAccepted: false };
  }

  const latestByEntity = new Map(state.latestByEntity).set(event.entityId, event);
  return { state: { seenEventIds, latestByEntity }, isAccepted: true };
}

/**
 * Adds the latest live changes to an item, but only if they are newer than the item. It is used on
 * cached data when an event arrives, and on API responses, because a slow one can be out of date.
 */
export function withLiveChanges<T extends ServiceRequest | Provider>(
  item: T,
  { latestByEntity }: LiveState,
): T {
  const latest = latestByEntity.get(item.id);
  if (!latest || latest.version <= item.version) return item;
  return { ...item, ...latest.changes, version: latest.version };
}
