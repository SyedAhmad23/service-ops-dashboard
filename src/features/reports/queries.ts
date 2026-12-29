import { useQuery } from "@tanstack/react-query";
import { callApi } from "@/lib/api-client";
import { requestKeys } from "@/lib/query-keys";
import { reportResponseSchema, type ReportResponse } from "@/shared/report";

// Waiting times grow even when no request changes, so live events alone are not enough.
const REFETCH_INTERVAL_MS = 60_000;

async function fetchReport(signal: AbortSignal): Promise<ReportResponse> {
  const response = await callApi("/api/reports", { signal });
  return reportResponseSchema.parse(await response.json());
}

export function useReport() {
  return useQuery({
    queryKey: requestKeys.report,
    queryFn: ({ signal }) => fetchReport(signal),
    refetchInterval: REFETCH_INTERVAL_MS,
  });
}
