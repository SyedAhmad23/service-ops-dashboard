import { describe, expect, it } from "vitest";
import type { LiveEvent } from "@/shared/live-event";
import type { ServiceRequest } from "@/shared/service-request";
import { EMPTY_LIVE_STATE, receiveEvent, withLiveChanges, type LiveState } from "./live-state";

const TIME = "2026-01-15T12:00:00.000Z";

const request: ServiceRequest = {
  id: "REQ-1001",
  customer: "Amina Abbott",
  providerId: null,
  providerName: null,
  status: "pending",
  pickup: { lat: 25.1, lng: 55.2 },
  destination: { lat: 25.2, lng: 55.3 },
  createdAt: TIME,
  updatedAt: TIME,
  version: 1,
};

function event(eventId: string, version: number, status: ServiceRequest["status"]): LiveEvent {
  return {
    eventId,
    type: "request.updated",
    entityId: request.id,
    version,
    timestamp: TIME,
    changes: { status, providerId: "PRV-01", providerName: "Bilal Noor", updatedAt: TIME },
  };
}

function receiveAll(events: LiveEvent[]): { state: LiveState; accepted: string[] } {
  const accepted: string[] = [];
  let state = EMPTY_LIVE_STATE;
  for (const next of events) {
    const result = receiveEvent(state, next);
    state = result.state;
    if (result.isAccepted) accepted.push(next.eventId);
  }
  return { state, accepted };
}

describe("receiveEvent", () => {
  it("accepts newer events", () => {
    const { state, accepted } = receiveAll([event("a", 2, "accepted"), event("b", 3, "completed")]);
    expect(accepted).toEqual(["a", "b"]);
    expect(withLiveChanges(request, state)).toMatchObject({ status: "completed", version: 3 });
  });

  it("ignores an event ID it has already seen, even with a higher version", () => {
    const { state, accepted } = receiveAll([event("a", 2, "accepted"), event("a", 9, "completed")]);
    expect(accepted).toEqual(["a"]);
    expect(withLiveChanges(request, state).status).toBe("accepted");
  });

  it("ignores an older event and one with the same version", () => {
    const { state, accepted } = receiveAll([
      event("a", 3, "completed"),
      event("b", 2, "accepted"),
      event("c", 3, "accepted"),
    ]);
    expect(accepted).toEqual(["a"]);
    expect(withLiveChanges(request, state).status).toBe("completed");
  });

  it("accepts an event after a gap, because it carries every changeable field", () => {
    const { state } = receiveAll([event("a", 7, "completed")]);
    expect(withLiveChanges(request, state)).toMatchObject({
      status: "completed",
      providerName: "Bilal Noor",
      version: 7,
    });
  });

  it("keeps the list of seen IDs bounded", () => {
    const events = Array.from({ length: 500 }, (_, i) => event(`e${i}`, i + 2, "accepted"));
    const { state } = receiveAll(events);
    expect(state.seenEventIds).toHaveLength(200);
    expect(state.seenEventIds.at(-1)).toBe("e499");
  });
});

describe("withLiveChanges", () => {
  const { state } = receiveAll([event("a", 3, "completed")]);

  it("keeps newer live data when an old API response arrives", () => {
    expect(withLiveChanges({ ...request, version: 2 }, state).status).toBe("completed");
  });

  it("keeps the API response when it is as new or newer", () => {
    const fresh: ServiceRequest = { ...request, status: "cancelled", version: 4 };
    expect(withLiveChanges(fresh, state)).toBe(fresh);
  });
});
