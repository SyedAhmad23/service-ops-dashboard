import { NextResponse, type NextRequest } from "next/server";
import { ApiError, respond } from "@/server/api-error";
import { requireSession } from "@/server/auth-guards";
import { getStore } from "@/server/store";
import { requestIdSchema } from "@/shared/service-request";

export function GET(request: NextRequest, { params }: RouteContext<"/api/requests/[id]">) {
  return respond(async () => {
    requireSession(request);
    const id = requestIdSchema.parse((await params).id);

    const serviceRequest = getStore().getRequest(id);
    if (!serviceRequest) throw new ApiError("NOT_FOUND", `Request ${id} does not exist.`);
    return NextResponse.json(serviceRequest);
  });
}
