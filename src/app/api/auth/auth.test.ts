import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TEST_ACCOUNTS } from "@/server/test-accounts";
import { getRequest, postRequest, resetServer, signInAs } from "@/test/api";
import { POST as login } from "./login/route";
import { POST as logout } from "./logout/route";
import { GET as me } from "./me/route";

function loginWith(email: string, password: string, options = {}) {
  return login(
    postRequest("/api/auth/login", { body: JSON.stringify({ email, password }), ...options }),
  );
}

const [admin] = TEST_ACCOUNTS;
if (!admin) throw new Error("Missing admin test account");

beforeEach(resetServer);
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("login", () => {
  it("starts a session with a protected cookie that /auth/me accepts", async () => {
    const response = await loginWith(admin.user.email, admin.password);
    const cookie = response.headers.get("set-cookie") ?? "";

    expect(response.status).toBe(200);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=lax/i);
    expect(cookie).toMatch(/Path=\//i);
    expect(cookie).not.toMatch(/Secure/i);

    const sessionId = /ops_session=([^;]+)/.exec(cookie)?.[1];
    const current = await me(getRequest("/api/auth/me", { sessionId }));
    expect(await current.json()).toMatchObject({ user: { role: "admin" } });
  });

  it("marks the cookie Secure in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const response = await loginWith(admin.user.email, admin.password);
    expect(response.headers.get("set-cookie")).toMatch(/Secure/i);
  });

  it("gives the same error for a wrong email and a wrong password", async () => {
    const wrongPassword = await loginWith(admin.user.email, "nope");
    const wrongEmail = await loginWith("nobody@example.com", admin.password);

    expect(wrongPassword.status).toBe(401);
    expect(wrongEmail.status).toBe(401);
    expect(await wrongPassword.json()).toEqual(await wrongEmail.json());
  });

  it("rejects a malformed body with 400", async () => {
    const invalidJson = await login(postRequest("/api/auth/login", { body: "{" }));
    const invalidEmail = await loginWith("not-an-email", "x");

    expect(invalidJson.status).toBe(400);
    expect(invalidEmail.status).toBe(400);
    expect(await invalidEmail.json()).toMatchObject({ error: { code: "INVALID_INPUT" } });
  });

  it("rejects a missing or foreign Origin", async () => {
    for (const origin of [null, "null", "https://evil.example"]) {
      const response = await loginWith(admin.user.email, admin.password, { origin });
      expect(response.status, String(origin)).toBe(403);
    }
  });

  it("uses APP_ORIGIN when it is set", async () => {
    vi.stubEnv("APP_ORIGIN", "https://ops.example.com");
    const options = { origin: "https://ops.example.com" };

    expect((await loginWith(admin.user.email, admin.password, options)).status).toBe(200);
    expect((await loginWith(admin.user.email, admin.password)).status).toBe(403);
  });
});

describe("session", () => {
  it("returns 401 without a session or with an unknown one", async () => {
    const missing = await me(getRequest("/api/auth/me"));
    const unknown = await me(getRequest("/api/auth/me", { sessionId: "made-up" }));

    expect(missing.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(await missing.json()).toMatchObject({ error: { code: "UNAUTHENTICATED" } });
  });

  it("expires after SESSION_TTL_MINUTES", async () => {
    vi.stubEnv("SESSION_TTL_MINUTES", "5");
    vi.useFakeTimers();
    const sessionId = signInAs("viewer");

    vi.advanceTimersByTime(5 * 60_000 - 1);
    expect((await me(getRequest("/api/auth/me", { sessionId }))).status).toBe(200);

    vi.advanceTimersByTime(1);
    expect((await me(getRequest("/api/auth/me", { sessionId }))).status).toBe(401);
  });
});

describe("logout", () => {
  it("ends the session on the server, so the old cookie stops working", async () => {
    const sessionId = signInAs("admin");

    expect((await logout(postRequest("/api/auth/logout", { sessionId }))).status).toBe(204);
    expect((await me(getRequest("/api/auth/me", { sessionId }))).status).toBe(401);
  });

  it("keeps the session when the Origin is foreign", async () => {
    const sessionId = signInAs("admin");
    const response = await logout(
      postRequest("/api/auth/logout", { sessionId, origin: "https://evil.example" }),
    );

    expect(response.status).toBe(403);
    expect((await me(getRequest("/api/auth/me", { sessionId }))).status).toBe(200);
  });
});
