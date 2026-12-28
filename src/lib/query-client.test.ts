import { describe, expect, it, vi } from "vitest";
import { ApiRequestError } from "./api-client";
import { createQueryClient } from "./query-client";

const expired = new ApiRequestError(401, "UNAUTHENTICATED", "Your session has ended.");

describe("createQueryClient", () => {
  it("clears cached data and reports the expiry when a query gets a 401", async () => {
    const onSessionExpired = vi.fn();
    const client = createQueryClient(onSessionExpired);
    client.setQueryData(["private"], "customer data");

    await expect(
      client.query({ queryKey: ["list"], queryFn: () => Promise.reject(expired) }),
    ).rejects.toBe(expired);

    expect(onSessionExpired).toHaveBeenCalledOnce();
    expect(client.getQueryData(["private"])).toBeUndefined();
  });

  it("keeps cached data on other errors", async () => {
    const onSessionExpired = vi.fn();
    const client = createQueryClient(onSessionExpired);
    client.setQueryData(["private"], "customer data");
    const forbidden = new ApiRequestError(403, "FORBIDDEN", "Not allowed.");

    await expect(
      client.query({ queryKey: ["list"], queryFn: () => Promise.reject(forbidden) }),
    ).rejects.toBe(forbidden);

    expect(onSessionExpired).not.toHaveBeenCalled();
    expect(client.getQueryData(["private"])).toBe("customer data");
  });
});
