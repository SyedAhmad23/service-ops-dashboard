import { NextResponse, type NextRequest } from "next/server";
import { respond } from "@/server/api-error";
import { requireSameOrigin, requireSession, SESSION_COOKIE } from "@/server/auth-guards";
import { deleteSession } from "@/server/sessions";

export function POST(request: NextRequest) {
  return respond(() => {
    requireSameOrigin(request);
    deleteSession(requireSession(request).id);
    const response = new NextResponse(null, { status: 204 });
    response.cookies.delete(SESSION_COOKIE);
    return response;
  });
}
