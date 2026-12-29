"use client";

import { useRef, type ReactNode } from "react";
import { ErrorNotice } from "@/components/error-notice";
import { ReportCardsSkeleton } from "@/components/page-skeletons";
import { Card } from "@/components/ui/card";
import { STATUS_COLOURS, STATUS_NAMES } from "@/features/requests/status-label";
import { cn } from "@/lib/cn";
import { WAITING_GROUPS, type ReportResponse, type WaitingGroup } from "@/shared/report";
import { BarList } from "./bar-list";
import { useReport } from "./queries";

const WAITING_NAMES: Record<WaitingGroup, string> = {
  under2h: "Under 2 hours",
  from2hTo6h: "2 to 6 hours",
  from6hTo12h: "6 to 12 hours",
  over12h: "Over 12 hours",
};

export function Reports() {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const { data, isPending, isError, isFetching, refetch } = useReport();

  return (
    <div className="space-y-5">
      <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-semibold tracking-tight">
        Reports
      </h1>

      {isError && (
        <ErrorNotice
          message="Couldn't load reports. Try again."
          onRetry={() => refetch()}
          isRetrying={isFetching}
          focusAfterwards={headingRef}
        />
      )}

      {isPending && <ReportCardsSkeleton />}

      {data && (
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <PendingByWait counts={data.pendingByWait} />
          <JobsByProvider providers={data.providers} />
        </div>
      )}
    </div>
  );
}

function PendingByWait({ counts }: { counts: ReportResponse["pendingByWait"] }) {
  const hasPending = WAITING_GROUPS.some((group) => counts[group] > 0);
  return (
    <ReportCard
      title="Pending requests by waiting time"
      description="How long ago each request that is still Pending was created."
    >
      {hasPending ? (
        <BarList
          label="Pending requests by waiting time"
          bars={WAITING_GROUPS.map((group) => ({
            label: WAITING_NAMES[group],
            summary: `${counts[group]} ${counts[group] === 1 ? "request" : "requests"}`,
            parts: [{ value: counts[group], colour: STATUS_COLOURS.pending }],
          }))}
        />
      ) : (
        <p className="py-8 text-center">No requests are pending.</p>
      )}
    </ReportCard>
  );
}

function JobsByProvider({ providers }: { providers: ReportResponse["providers"] }) {
  return (
    <ReportCard
      title="Jobs by provider"
      description="Accepted and Completed requests, busiest provider first."
    >
      {providers.length > 0 ? (
        <>
          <ul aria-label="Colours" className="mb-4 flex gap-4 text-muted-foreground">
            {(["accepted", "completed"] as const).map((status) => (
              <li key={status} className="flex items-center gap-2">
                <span aria-hidden className={cn("size-2.5 rounded-xs", STATUS_COLOURS[status])} />
                {STATUS_NAMES[status]}
              </li>
            ))}
          </ul>
          <BarList
            label="Jobs by provider"
            bars={providers.map(({ name, accepted, completed }) => ({
              label: name,
              summary: `${accepted} accepted, ${completed} completed`,
              parts: [
                { value: accepted, colour: STATUS_COLOURS.accepted },
                { value: completed, colour: STATUS_COLOURS.completed },
              ],
            }))}
          />
        </>
      ) : (
        <p className="py-8 text-center">There are no providers yet.</p>
      )}
    </ReportCard>
  );
}

type ReportCardProps = { title: string; description: string; children: ReactNode };

function ReportCard({ title, description, children }: ReportCardProps) {
  return (
    <Card className="p-5">
      <h2 className="text-base font-semibold">{title}</h2>
      <p className="mt-1 mb-5 text-muted-foreground">{description}</p>
      {children}
    </Card>
  );
}
