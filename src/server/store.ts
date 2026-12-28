import type { LiveEvent } from "@/shared/live-event";
import type { Provider } from "@/shared/provider";
import type { ServiceRequest } from "@/shared/service-request";
import { createSeed } from "./seed";

type EventListener = (event: LiveEvent) => void;

export class Store {
  private readonly requests: Map<string, ServiceRequest>;
  private readonly providers: Map<string, Provider>;
  private readonly listeners = new Set<EventListener>();
  private lastEventNumber = 0;

  constructor(now: Date) {
    const seed = createSeed(now);
    this.requests = new Map(seed.requests.map((request) => [request.id, request]));
    this.providers = new Map(seed.providers.map((provider) => [provider.id, provider]));
  }

  listRequests(): ServiceRequest[] {
    return [...this.requests.values()];
  }

  getRequest(id: string): ServiceRequest | undefined {
    return this.requests.get(id);
  }

  listProviders(): Provider[] {
    return [...this.providers.values()];
  }

  getProvider(id: string): Provider | undefined {
    return this.providers.get(id);
  }

  updateRequest(
    current: ServiceRequest,
    changes: Partial<Pick<ServiceRequest, "status" | "providerId" | "providerName">>,
  ): ServiceRequest {
    const updatedAt = new Date().toISOString();
    const updated: ServiceRequest = {
      ...current,
      ...changes,
      updatedAt,
      version: current.version + 1,
    };
    this.requests.set(updated.id, updated);

    const { status, providerId, providerName } = updated;
    this.publish({
      eventId: this.nextEventId(),
      type: "request.updated",
      entityId: updated.id,
      version: updated.version,
      timestamp: updatedAt,
      changes: { status, providerId, providerName, updatedAt },
    });
    return updated;
  }

  updateProvider(
    current: Provider,
    changes: Partial<Pick<Provider, "status" | "location" | "lastLocationAt">>,
  ): Provider {
    const updated: Provider = { ...current, ...changes, version: current.version + 1 };
    this.providers.set(updated.id, updated);

    const { status, location, lastLocationAt } = updated;
    this.publish({
      eventId: this.nextEventId(),
      type: "provider.updated",
      entityId: updated.id,
      version: updated.version,
      timestamp: new Date().toISOString(),
      changes: { status, location, lastLocationAt },
    });
    return updated;
  }

  nextEventId(): string {
    this.lastEventNumber += 1;
    return `evt_${String(this.lastEventNumber).padStart(6, "0")}`;
  }

  publish(event: LiveEvent): void {
    for (const listener of this.listeners) listener(event);
  }

  subscribe(listener: EventListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  get listenerCount(): number {
    return this.listeners.size;
  }
}

declare global {
  var serviceOpsStore: Store | undefined;
}

// On globalThis because a hot reload re-runs this module, which would reset the data.
export function getStore(): Store {
  return (globalThis.serviceOpsStore ??= new Store(new Date()));
}
