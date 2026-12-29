import { beforeEach, describe, expect, it } from "vitest";
import { GET as listProviders } from "@/app/api/providers/route";
import { GET as getReport } from "@/app/api/reports/route";
import { getStore } from "@/server/store";
import { providerListResponseSchema } from "@/shared/provider";
import { requestListResponseSchema, type RequestStatus } from "@/shared/service-request";
import { getRequest, postRequest, resetServer, signInAs } from "@/test/api";
import { POST as cancel } from "./[id]/cancel/route";
import { GET as getDetails } from "./[id]/route";
import { GET as exportCsv } from "./export/route";
import { GET as list } from "./route";

const params = (id: string) => ({ params: Promise.resolve({ id }) });

function cancelRequest(id: string, options: Parameters<typeof postRequest>[1]) {
  return cancel(postRequest(`/api/requests/${id}/cancel`, options), params(id));
}

function idWithStatus(status: RequestStatus): string {
  const match = getStore()
    .listRequests()
    .find((request) => request.status === status);
  if (!match) throw new Error(`No ${status} request in the seed`);
  return match.id;
}

beforeEach(resetServer);

describe("GET /api/requests", () => {
  it("applies search, status, sort and pagination from the URL", async () => {
    const response = await list(
      getRequest("/api/requests?status=pending&sort=createdAt&order=asc&page=2&pageSize=5", {
        sessionId: signInAs("viewer"),
      }),
    );
    const body = requestListResponseSchema.parse(await response.json());

    expect(response.status).toBe(200);
    expect(body.items).toHaveLength(5);
    expect(body.items.every((r) => r.status === "pending")).toBe(true);
    expect(body.pagination).toEqual({ page: 2, pageSize: 5, totalItems: 16, totalPages: 4 });
    expect(body.counts).toEqual({ pending: 16, accepted: 8, completed: 16, cancelled: 8 });
  });

  it.each([
    "status=unknown",
    "sort=version",
    "order=up",
    "page=0",
    "page=abc",
    "pageSize=51",
    `search=${"x".repeat(101)}`,
  ])("rejects %s with 400", async (query) => {
    const response = await list(
      getRequest(`/api/requests?${query}`, { sessionId: signInAs("viewer") }),
    );

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ error: { code: "INVALID_INPUT" } });
  });
});

describe("GET /api/requests/export", () => {
  const exportWith = (query: string) =>
    exportCsv(getRequest(`/api/requests/export?${query}`, { sessionId: signInAs("viewer") }));

  it("returns every match in order as a CSV file, whatever the page is", async () => {
    const response = await exportWith("status=pending&sort=id&order=asc&page=2&pageSize=5");
    const lines = (await response.text()).trimEnd().split("\r\n");
    const ids = lines.slice(1).map((line) => line.split(",")[0]);

    expect(response.headers.get("content-type")).toBe("text/csv; charset=utf-8");
    expect(response.headers.get("content-disposition")).toContain("attachment");
    expect(ids).toHaveLength(16);
    expect(ids).toEqual([...ids].sort());
    expect(lines.slice(1).every((line) => line.includes(",pending,"))).toBe(true);
  });

  it("rejects a sort field that is not on the list", async () => {
    expect((await exportWith("sort=version")).status).toBe(400);
  });
});

describe("GET /api/requests/:id", () => {
  it("returns the request, 404 for an unknown ID and 400 for a malformed one", async () => {
    const sessionId = signInAs("viewer");
    const get = (id: string) =>
      getDetails(getRequest(`/api/requests/${id}`, { sessionId }), params(id));

    expect(await (await get("REQ-1001")).json()).toMatchObject({ id: "REQ-1001" });
    expect((await get("REQ-9999")).status).toBe(404);
    expect((await get("nope")).status).toBe(400);
  });
});

describe("GET /api/providers", () => {
  it("returns all six providers with their location", async () => {
    const response = await listProviders(
      getRequest("/api/providers", { sessionId: signInAs("viewer") }),
    );

    expect(providerListResponseSchema.parse(await response.json()).items).toHaveLength(6);
  });
});

describe("POST /api/requests/:id/cancel", () => {
  it("lets an admin cancel a pending request and raises its version", async () => {
    const id = idWithStatus("pending");
    const before = getStore().getRequest(id);
    const response = await cancelRequest(id, { sessionId: signInAs("admin") });

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      id,
      status: "cancelled",
      version: (before?.version ?? 0) + 1,
    });
    expect(getStore().getRequest(id)?.status).toBe("cancelled");
  });

  it("rejects a viewer with 403 and leaves the request pending", async () => {
    const id = idWithStatus("pending");
    const response = await cancelRequest(id, { sessionId: signInAs("viewer") });

    expect(response.status).toBe(403);
    expect(getStore().getRequest(id)?.status).toBe("pending");
  });

  it("rejects an admin when the Origin is foreign", async () => {
    const id = idWithStatus("pending");
    const response = await cancelRequest(id, {
      sessionId: signInAs("admin"),
      origin: "https://evil.example",
    });

    expect(response.status).toBe(403);
    expect(getStore().getRequest(id)?.status).toBe("pending");
  });

  it("returns 404 for an unknown ID", async () => {
    const response = await cancelRequest("REQ-9999", { sessionId: signInAs("admin") });
    expect(response.status).toBe(404);
  });

  it.each(["accepted", "completed", "cancelled"] as const)(
    "returns 409 when the request is already %s",
    async (status) => {
      const response = await cancelRequest(idWithStatus(status), { sessionId: signInAs("admin") });

      expect(response.status).toBe(409);
      expect(await response.json()).toMatchObject({ error: { code: "REQUEST_NOT_PENDING" } });
    },
  );

  it("cancels only once when the same request is sent twice", async () => {
    const id = idWithStatus("pending");
    const sessionId = signInAs("admin");
    const responses = await Promise.all([
      cancelRequest(id, { sessionId }),
      cancelRequest(id, { sessionId }),
    ]);

    expect(responses.map((r) => r.status).sort()).toEqual([200, 409]);
  });
});

describe("without a session", () => {
  it("returns 401 from every data route", async () => {
    const id = idWithStatus("pending");
    const responses = await Promise.all([
      list(getRequest("/api/requests")),
      getDetails(getRequest(`/api/requests/${id}`), params(id)),
      listProviders(getRequest("/api/providers")),
      exportCsv(getRequest("/api/requests/export")),
      getReport(getRequest("/api/reports")),
      cancelRequest(id, {}),
    ]);

    expect(responses.map((r) => r.status)).toEqual([401, 401, 401, 401, 401, 401]);
    expect(getStore().getRequest(id)?.status).toBe("pending");
  });
});
