import { NextResponse, type NextRequest } from "next/server";
import { respond } from "@/server/api-error";
import { requireSession } from "@/server/auth-guards";
import { getStore } from "@/server/store";
import type { ProviderListResponse } from "@/shared/provider";

export function GET(request: NextRequest) {
  return respond(() => {
    requireSession(request);
    const body: ProviderListResponse = { items: getStore().listProviders() };
    return NextResponse.json(body);
  });
}
