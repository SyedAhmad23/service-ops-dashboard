import { NextResponse, type NextRequest } from "next/server";
import { respond } from "@/server/api-error";
import { requireSession } from "@/server/auth-guards";
import { listRequests } from "@/server/list-requests";
import { getStore } from "@/server/store";
import { requestListQuerySchema } from "@/shared/service-request";

export function GET(request: NextRequest) {
  return respond(() => {
    requireSession(request);
    const query = requestListQuerySchema.parse(Object.fromEntries(request.nextUrl.searchParams));
    return NextResponse.json(listRequests(getStore().listRequests(), query));
  });
}
