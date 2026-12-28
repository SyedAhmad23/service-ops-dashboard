import { describe, expect, it } from "vitest";
import { providerSchema } from "@/shared/provider";
import { serviceRequestSchema } from "@/shared/service-request";
import { createSeed } from "./seed";

const now = new Date("2026-01-15T12:00:00.000Z");

describe("createSeed", () => {
  const { requests, providers } = createSeed(now);

  it("gives the same data on every start", () => {
    expect(createSeed(now)).toEqual({ requests, providers });
  });

  it("creates 48 valid requests across all statuses and 6 valid providers", () => {
    const count = (status: string) => requests.filter((r) => r.status === status).length;

    expect(requests.every((r) => serviceRequestSchema.safeParse(r).success)).toBe(true);
    expect(providers.every((p) => providerSchema.safeParse(p).success)).toBe(true);
    expect(new Set(requests.map((r) => r.id)).size).toBe(48);
    expect(providers).toHaveLength(6);
    expect([count("pending"), count("accepted"), count("completed"), count("cancelled")]).toEqual([
      16, 8, 16, 8,
    ]);
  });

  it("assigns providers only to accepted and completed requests", () => {
    for (const request of requests) {
      const shouldHaveProvider = request.status === "accepted" || request.status === "completed";
      expect(request.providerId !== null, request.id).toBe(shouldHaveProvider);
    }
  });

  it("marks a provider as on a job only when it has an accepted request", () => {
    for (const provider of providers) {
      const hasJob = requests.some((r) => r.status === "accepted" && r.providerId === provider.id);
      expect(provider.status, provider.id).toBe(hasJob ? "on_job" : "available");
    }
  });

  it("never dates a request in the future or updates it before it was created", () => {
    for (const request of requests) {
      expect(request.createdAt <= request.updatedAt, request.id).toBe(true);
      expect(request.updatedAt <= now.toISOString(), request.id).toBe(true);
    }
  });
});
