import type { Provider } from "@/shared/provider";
import type { ServiceRequest } from "@/shared/service-request";
import { createSeed } from "./seed";

export class Store {
  private readonly requests: Map<string, ServiceRequest>;
  private readonly providers: Map<string, Provider>;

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

  updateRequest(
    current: ServiceRequest,
    changes: Partial<Pick<ServiceRequest, "status" | "providerId" | "providerName">>,
  ): ServiceRequest {
    const updated: ServiceRequest = {
      ...current,
      ...changes,
      updatedAt: new Date().toISOString(),
      version: current.version + 1,
    };
    this.requests.set(updated.id, updated);
    return updated;
  }
}

declare global {
  var serviceOpsStore: Store | undefined;
}

// On globalThis because a hot reload re-runs this module, which would reset the data.
export function getStore(): Store {
  return (globalThis.serviceOpsStore ??= new Store(new Date()));
}
