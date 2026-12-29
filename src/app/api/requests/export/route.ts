import type { NextRequest } from "next/server";
import { respond } from "@/server/api-error";
import { requireSession } from "@/server/auth-guards";
import { findRequests } from "@/server/list-requests";
import { toCsv } from "@/server/requests-csv";
import { getStore } from "@/server/store";
import { requestExportQuerySchema } from "@/shared/service-request";

export function GET(request: NextRequest) {
  return respond(() => {
    requireSession(request);
    const query = requestExportQuerySchema.parse(Object.fromEntries(request.nextUrl.searchParams));
    return new Response(toCsv(findRequests(getStore().listRequests(), query)), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="requests.csv"',
      },
    });
  });
}
