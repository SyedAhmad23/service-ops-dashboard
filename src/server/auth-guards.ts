import type { NextRequest } from "next/server";
import { ApiError } from "./api-error";
import { findSession, type Session } from "./sessions";

export const SESSION_COOKIE = "ops_session";

export function requireSession(request: NextRequest): Session {
  const id = request.cookies.get(SESSION_COOKIE)?.value;
  const session = id ? findSession(id) : undefined;
  if (!session) throw new ApiError("UNAUTHENTICATED", "Your session has ended. Sign in again.");
  return session;
}

export function requireAdmin(request: NextRequest): Session {
  const session = requireSession(request);
  if (session.user.role !== "admin") {
    throw new ApiError("FORBIDDEN", "Only an Operations Admin can do this.");
  }
  return session;
}

/** CSRF check: browsers always send Origin on POST, and another site cannot fake it. */
export function requireSameOrigin(request: NextRequest): void {
  const origin = request.headers.get("origin");
  const expected = process.env.APP_ORIGIN;
  const matches = expected
    ? origin === expected
    : origin !== null && hostOf(origin) === request.headers.get("host");
  if (!matches) throw new ApiError("FORBIDDEN", "This request came from another site.");
}

function hostOf(origin: string): string | null {
  return URL.canParse(origin) ? new URL(origin).host : null;
}
