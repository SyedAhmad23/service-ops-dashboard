import { NextResponse, type NextRequest } from "next/server";
import { ApiError, respond } from "@/server/api-error";
import { requireAdmin, requireSameOrigin } from "@/server/auth-guards";
import { getStore } from "@/server/store";
import { requestIdSchema } from "@/shared/service-request";

export function POST(request: NextRequest, { params }: RouteContext<"/api/requests/[id]/cancel">) {
  return respond(async () => {
    requireSameOrigin(request);
    requireAdmin(request);
    const id = requestIdSchema.parse((await params).id);

    const store = getStore();
    const current = store.getRequest(id);
    if (!current) throw new ApiError("NOT_FOUND", `Request ${id} does not exist.`);
    if (current.status !== "pending") {
      throw new ApiError(
        "REQUEST_NOT_PENDING",
        `Request ${id} is already ${current.status}, so it can't be cancelled.`,
      );
    }
    return NextResponse.json(store.updateRequest(current, { status: "cancelled" }));
  });
}
