import type { Coordinates } from "@/shared/coordinates";
import type { LiveEvent } from "@/shared/live-event";
import type { ServiceRequest } from "@/shared/service-request";
import { DUBAI_AREAS } from "./seed";
import { getStore, type Store } from "./store";

const TICK_MS = 3_000;
const STEP_DEGREES = 0.0008;

const TICKS_PER_STATUS_CHANGE = 5;
const TICKS_PER_DUPLICATE = 7;
const TICKS_PER_OLDER_EVENT = 11;

// Never accept the last ones, so there is always a request an admin can cancel.
const MIN_PENDING = 6;

// This provider stops sending its location, so the stale state can be seen.
const SILENT_PROVIDER_ID = "PRV-06";
const SILENT_AFTER_TICKS = 3;

const HISTORY_SIZE = 40;

/** Changes the store on a fixed pattern: the same number of ticks always gives the same result. */
export class Simulator {
  private ticks = 0;
  private acceptedCount = 0;
  private history: LiveEvent[] = [];
  private readonly nextArea = new Map<string, number>();

  constructor(private readonly store: Store) {
    store.subscribe((event) => {
      this.history = [...this.history, event].slice(-HISTORY_SIZE);
    });
  }

  tick(): void {
    this.ticks += 1;
    this.moveProviders();
    if (this.ticks % TICKS_PER_STATUS_CHANGE === 0) this.changeOneRequest();
    if (this.ticks % TICKS_PER_DUPLICATE === 0) this.repeatLastEvent();
    if (this.ticks % TICKS_PER_OLDER_EVENT === 0) this.sendOlderEvent();
  }

  private moveProviders(): void {
    this.store.listProviders().forEach((provider, index) => {
      if (provider.id === SILENT_PROVIDER_ID && this.ticks > SILENT_AFTER_TICKS) return;

      const areaIndex = this.nextArea.get(provider.id) ?? index * 2 + 1;
      const target = DUBAI_AREAS[areaIndex % DUBAI_AREAS.length] ?? provider.location;
      const location = stepTowards(provider.location, target);
      const hasArrived = location.lat === target.lat && location.lng === target.lng;
      this.nextArea.set(provider.id, hasArrived ? areaIndex + 1 : areaIndex);

      this.store.updateProvider(provider, { location, lastLocationAt: new Date().toISOString() });
    });
  }

  private changeOneRequest(): void {
    const requests = this.store.listRequests();
    const pending = requests.filter((request) => request.status === "pending");
    const oldestAccepted = requests.find((request) => request.status === "accepted");
    const isTurnToAccept = (this.ticks / TICKS_PER_STATUS_CHANGE) % 2 === 1;

    const oldestPending = pending.length > MIN_PENDING ? pending[0] : undefined;
    if (oldestPending && (isTurnToAccept || !oldestAccepted)) this.accept(oldestPending);
    else if (oldestAccepted) this.complete(oldestAccepted);
  }

  private accept(request: ServiceRequest): void {
    const providers = this.store.listProviders().filter(({ id }) => id !== SILENT_PROVIDER_ID);
    const provider = providers[this.acceptedCount % providers.length];
    if (!provider) return;
    this.acceptedCount += 1;

    this.store.updateRequest(request, {
      status: "accepted",
      providerId: provider.id,
      providerName: provider.name,
    });
    if (provider.status !== "on_job") this.store.updateProvider(provider, { status: "on_job" });
  }

  private complete(request: ServiceRequest): void {
    this.store.updateRequest(request, { status: "completed" });

    const hasAnotherJob = this.store
      .listRequests()
      .some((other) => other.status === "accepted" && other.providerId === request.providerId);
    const provider = request.providerId ? this.store.getProvider(request.providerId) : undefined;
    if (provider && !hasAnotherJob) this.store.updateProvider(provider, { status: "available" });
  }

  /** Networks can deliver an event twice. The event ID is the same. */
  private repeatLastEvent(): void {
    const last = this.history.at(-1);
    if (last) this.store.publish(last);
  }

  /** Networks can deliver events out of order. The ID is new but the version is old. */
  private sendOlderEvent(): void {
    const older = this.history.find(
      (event) =>
        event.type === "provider.updated" &&
        event.version < (this.store.getProvider(event.entityId)?.version ?? 0),
    );
    if (older) this.store.publish({ ...older, eventId: this.store.nextEventId() });
  }
}

function stepTowards(from: Coordinates, to: Coordinates): Coordinates {
  const distance = Math.hypot(to.lat - from.lat, to.lng - from.lng);
  if (distance <= STEP_DEGREES) return to;
  const ratio = STEP_DEGREES / distance;
  return {
    lat: Number((from.lat + (to.lat - from.lat) * ratio).toFixed(5)),
    lng: Number((from.lng + (to.lng - from.lng) * ratio).toFixed(5)),
  };
}

declare global {
  var serviceOpsSimulatorTimer: ReturnType<typeof setInterval> | undefined;
}

/** Starts the simulator once per process. A hot reload finds the timer on globalThis and stops here. */
export function startSimulator(): void {
  if (process.env.SIMULATOR === "off" || globalThis.serviceOpsSimulatorTimer) return;
  const simulator = new Simulator(getStore());
  globalThis.serviceOpsSimulatorTimer = setInterval(() => simulator.tick(), TICK_MS);
}
