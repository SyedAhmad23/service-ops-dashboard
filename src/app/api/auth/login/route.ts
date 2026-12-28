import { NextResponse, type NextRequest } from "next/server";
import { ApiError, respond } from "@/server/api-error";
import { requireSameOrigin, SESSION_COOKIE } from "@/server/auth-guards";
import { createSession, deleteSession } from "@/server/sessions";
import { TEST_ACCOUNTS } from "@/server/test-accounts";
import { loginBodySchema, type SessionResponse } from "@/shared/auth";

export function POST(request: NextRequest) {
  return respond(async () => {
    requireSameOrigin(request);
    const { email, password } = loginBodySchema.parse(await request.json().catch(() => null));

    const account = TEST_ACCOUNTS.find((candidate) => candidate.user.email === email);
    if (!account || account.password !== password) {
      throw new ApiError("INVALID_CREDENTIALS", "Email or password is incorrect.");
    }

    const previousId = request.cookies.get(SESSION_COOKIE)?.value;
    if (previousId) deleteSession(previousId);

    const session = createSession(account.user);
    const expires = new Date(session.expiresAt);
    const body: SessionResponse = { user: session.user, expiresAt: expires.toISOString() };
    const response = NextResponse.json(body);
    response.cookies.set(SESSION_COOKIE, session.id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: process.env.NODE_ENV === "production",
      expires,
    });
    return response;
  });
}
