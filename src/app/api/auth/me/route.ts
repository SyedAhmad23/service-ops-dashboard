import { NextResponse, type NextRequest } from "next/server";
import { respond } from "@/server/api-error";
import { requireSession } from "@/server/auth-guards";
import type { SessionResponse } from "@/shared/auth";

export function GET(request: NextRequest) {
  return respond(() => {
    const session = requireSession(request);
    const body: SessionResponse = {
      user: session.user,
      expiresAt: new Date(session.expiresAt).toISOString(),
    };
    return NextResponse.json(body);
  });
}
