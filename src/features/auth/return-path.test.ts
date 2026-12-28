import { describe, expect, it } from "vitest";
import { safeReturnPath, signInPath } from "./return-path";

describe("safeReturnPath", () => {
  it("keeps internal paths with their filters", () => {
    expect(safeReturnPath("/?status=pending&page=2")).toBe("/?status=pending&page=2");
    expect(safeReturnPath("/requests/REQ-1001")).toBe("/requests/REQ-1001");
  });

  it.each([
    undefined,
    "",
    "requests",
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "/\t/evil.example",
    "/.//evil.example",
    "javascript:alert(1)",
  ])("falls back to the dashboard for %j", (path) => {
    expect(safeReturnPath(path)).toBe("/");
  });
});

describe("signInPath", () => {
  it("carries the reason and a return path that survives the round trip", () => {
    const path = signInPath("/?status=pending&page=2", "expired");
    const params = new URL(path, "http://localhost").searchParams;

    expect(params.get("reason")).toBe("expired");
    expect(safeReturnPath(params.get("next") ?? undefined)).toBe("/?status=pending&page=2");
  });

  it("stays short when there is nothing to carry", () => {
    expect(signInPath("/")).toBe("/sign-in");
  });
});
