import { NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/server/auth-guards";
import { createSession } from "@/server/sessions";
import { TEST_ACCOUNTS } from "@/server/test-accounts";
import type { Role } from "@/shared/auth";

const APP_URL = "http://localhost:3000";

type RequestOptions = { sessionId?: string; body?: string; origin?: string | null };

export function getRequest(path: string, { sessionId }: RequestOptions = {}): NextRequest {
  return new NextRequest(`${APP_URL}${path}`, { headers: headersFor(sessionId) });
}

export function postRequest(
  path: string,
  { sessionId, body, origin = APP_URL }: RequestOptions = {},
): NextRequest {
  const headers = headersFor(sessionId);
  if (origin !== null) headers.set("origin", origin);
  return new NextRequest(`${APP_URL}${path}`, { method: "POST", headers, body });
}

export function signInAs(role: Role): string {
  const account = TEST_ACCOUNTS.find(({ user }) => user.role === role);
  if (!account) throw new Error(`No test account for ${role}`);
  return createSession(account.user).id;
}

export function resetServer(): void {
  globalThis.serviceOpsStore = undefined;
  globalThis.serviceOpsSessions = undefined;
}

function headersFor(sessionId?: string): Headers {
  const headers = new Headers({ host: "localhost:3000" });
  if (sessionId) headers.set("cookie", `${SESSION_COOKIE}=${sessionId}`);
  return headers;
}
