import { describe, expect, it } from "vitest";
import { requestListQuerySchema, type RequestListQuery } from "@/shared/service-request";
import { listRequests } from "./list-requests";
import { createSeed } from "./seed";

const { requests } = createSeed(new Date("2026-01-15T12:00:00.000Z"));

function list(query: Partial<RequestListQuery> = {}) {
  return listRequests(requests, { ...requestListQuerySchema.parse({}), ...query });
}

describe("listRequests", () => {
  it("filters by status but counts all requests", () => {
    const result = list({ status: "cancelled", pageSize: 50 });

    expect(result.items).toHaveLength(8);
    expect(result.items.every((r) => r.status === "cancelled")).toBe(true);
    expect(result.counts).toEqual({ pending: 16, accepted: 8, completed: 16, cancelled: 8 });
  });

  it("searches request ID, customer and provider without case sensitivity", () => {
    expect(list({ search: "req-1007" }).items.map((r) => r.id)).toEqual(["REQ-1007"]);
    expect(list({ search: "AMINA ABBOTT" }).items.map((r) => r.customer)).toEqual(["Amina Abbott"]);

    const byProvider = list({ search: "elena petrova", pageSize: 50 }).items;
    expect(byProvider.length).toBeGreaterThan(0);
    expect(byProvider.every((r) => r.providerName === "Elena Petrova")).toBe(true);
  });

  it("combines search and status", () => {
    const result = list({ search: "amina", status: "pending", pageSize: 50 });

    expect(result.pagination.totalItems).toBeGreaterThan(0);
    expect(
      result.items.every((r) => r.status === "pending" && r.customer.startsWith("Amina")),
    ).toBe(true);
  });

  it("returns every request exactly once across pages, even when sort values tie", () => {
    const ids = [1, 2, 3, 4, 5].flatMap((page) =>
      list({ sort: "status", order: "asc", page }).items.map((r) => r.id),
    );

    expect(ids).toHaveLength(48);
    expect(new Set(ids).size).toBe(48);
  });

  it("breaks ties by ID in both directions", () => {
    for (const order of ["asc", "desc"] as const) {
      const pendingIds = list({ sort: "status", order, pageSize: 50 })
        .items.filter((r) => r.status === "pending")
        .map((r) => r.id);
      expect(pendingIds).toEqual([...pendingIds].sort());
    }
  });

  it("sorts by time in both directions", () => {
    const newestFirst = list({ sort: "createdAt", order: "desc", pageSize: 50 }).items;
    const oldestFirst = list({ sort: "createdAt", order: "asc", pageSize: 50 }).items;

    expect(newestFirst[0]?.id).toBe("REQ-1048");
    expect(oldestFirst[0]?.id).toBe("REQ-1001");
  });

  it("keeps requests without a provider last in both directions", () => {
    for (const order of ["asc", "desc"] as const) {
      const assigned = list({ sort: "provider", order, pageSize: 50 }).items.map(
        (r) => r.providerName !== null,
      );
      expect(assigned.lastIndexOf(true)).toBeLessThan(assigned.indexOf(false));
    }
  });

  it("reports page metadata, including for a page past the end", () => {
    expect(list({ page: 5 })).toMatchObject({
      items: { length: 8 },
      pagination: { page: 5, pageSize: 10, totalItems: 48, totalPages: 5 },
    });
    expect(list({ page: 6 }).items).toEqual([]);
    expect(list({ search: "no such request" }).pagination).toMatchObject({
      totalItems: 0,
      totalPages: 1,
    });
  });
});
