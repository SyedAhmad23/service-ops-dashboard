import { NextResponse, type NextRequest } from "next/server";
import { respond } from "@/server/api-error";
import { requireSession } from "@/server/auth-guards";
import { createReport } from "@/server/report";
import { getStore } from "@/server/store";

export function GET(request: NextRequest) {
  return respond(() => {
    requireSession(request);
    const store = getStore();
    return NextResponse.json(createReport(store.listRequests(), store.listProviders(), new Date()));
  });
}
