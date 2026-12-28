import type { NextRequest } from "next/server";
import { respond } from "@/server/api-error";
import { requireSession } from "@/server/auth-guards";
import { createEventStream } from "@/server/event-stream";

export function GET(request: NextRequest) {
  return respond(() => {
    const session = requireSession(request);
    return new Response(createEventStream(session, request.signal), {
      headers: {
        "Content-Type": "text/event-stream",
        // no-transform stops compression, which would hold events back in a buffer.
        "Cache-Control": "no-store, no-transform",
      },
    });
  });
}
