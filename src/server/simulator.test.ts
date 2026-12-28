import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EMPTY_LIVE_STATE, receiveEvent, withLiveChanges } from "@/features/live/live-state";
import { liveEventSchema, type LiveEvent } from "@/shared/live-event";
import { Simulator, startSimulator } from "./simulator";
import { getStore, Store } from "./store";

const START = new Date("2026-01-15T12:00:00.000Z");

function run(ticks: number) {
  vi.setSystemTime(START);
  const store = new Store(START);
  const initial = { requests: store.listRequests(), providers: store.listProviders() };
  const events: LiveEvent[] = [];
  store.subscribe((event) => events.push(event));
  const simulator = new Simulator(store);
  for (let i = 0; i < ticks; i++) {
    vi.advanceTimersByTime(3_000);
    simulator.tick();
  }
  return { store, initial, events };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  clearInterval(globalThis.serviceOpsSimulatorTimer);
  globalThis.serviceOpsSimulatorTimer = undefined;
  globalThis.serviceOpsStore = undefined;
});

describe("Simulator", () => {
  it("gives the same events on every run, and each one is valid", () => {
    const first = run(60).events;
    expect(run(60).events).toEqual(first);
    expect(first.every((event) => liveEventSchema.safeParse(event).success)).toBe(true);
  });

  it("only moves requests forward, never cancels, and leaves six pending", () => {
    const { store, initial } = run(400);
    const next = { pending: "accepted", accepted: "completed" };
    const count = (status: string) =>
      store.listRequests().filter((request) => request.status === status).length;

    expect([count("pending"), count("accepted"), count("completed"), count("cancelled")]).toEqual([
      6, 0, 34, 8,
    ]);
    for (const before of initial.requests) {
      const after = store.getRequest(before.id);
      if (after?.version === before.version) continue;
      expect(Object.keys(next)).toContain(before.status);
      expect(after?.providerId, before.id).not.toBeNull();
    }
  });

  it("sends duplicates and older events on purpose", () => {
    const { events } = run(30);
    const ids = events.map((event) => event.eventId);
    const newest = new Map<string, number>();
    const olderEvents = events.filter((event, index) => {
      const isOlder = event.version < (newest.get(event.entityId) ?? 0);
      if (!isOlder) newest.set(event.entityId, event.version);
      return isOlder && ids.indexOf(event.eventId) === index;
    });

    expect(new Set(ids).size).toBeLessThan(ids.length);
    expect(olderEvents.length).toBeGreaterThan(0);
  });

  it("lets one provider go silent while the others keep reporting", () => {
    const { store } = run(20);
    const silent = store.listProviders().filter(
      (provider) => Date.now() - Date.parse(provider.lastLocationAt) > 30_000,
    );
    expect(silent.map((provider) => provider.id)).toEqual(["PRV-06"]);
  });

  it("agrees with the API: a client that follows the events ends up with the store's data", () => {
    const { store, initial, events } = run(400);
    const state = events.reduce(
      (current, event) => receiveEvent(current, event).state,
      EMPTY_LIVE_STATE,
    );

    expect(initial.requests.map((r) => withLiveChanges(r, state))).toEqual(store.listRequests());
    expect(initial.providers.map((p) => withLiveChanges(p, state))).toEqual(store.listProviders());
  });
});

describe("startSimulator", () => {
  it("runs only one simulator, even when it is started twice", () => {
    startSimulator();
    startSimulator();
    vi.advanceTimersByTime(3_000);
    expect(getStore().getProvider("PRV-01")?.version).toBe(2);
  });

  it("does nothing when SIMULATOR is off", () => {
    vi.stubEnv("SIMULATOR", "off");
    startSimulator();
    vi.advanceTimersByTime(30_000);
    expect(getStore().getProvider("PRV-01")?.version).toBe(1);
  });
});
