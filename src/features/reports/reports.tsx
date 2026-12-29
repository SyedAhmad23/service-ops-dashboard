"use client";

import { useRef } from "react";
import { ErrorNotice } from "@/components/error-notice";
import { ReportContentSkeleton } from "@/components/page-skeletons";
import { ACTIVITY_SERIES, ActivityChart } from "./activity-chart";
import { LongestWaiting } from "./longest-waiting";
import { ProviderJobs } from "./provider-jobs";
import { useReport } from "./queries";
import { Legend, ReportCard } from "./report-card";
import { ReportSummary } from "./report-summary";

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

      {isPending && <ReportContentSkeleton />}

      {data && (
        <>
          <ReportSummary summary={data.summary} longestWaiting={data.longestWaiting} />
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_21rem]">
            <ReportCard
              title="Requests created in the last 24 hours"
              description="Every 2 hours, by where they stand now."
              legend={<Legend items={ACTIVITY_SERIES.toReversed()} />}
            >
              <ActivityChart periods={data.periods} />
            </ReportCard>
            <ReportCard title="Waiting longest" description="Pending requests, oldest first.">
              <LongestWaiting
                requests={data.longestWaiting}
                pendingCount={data.summary.pending}
              />
            </ReportCard>
          </div>
          <ReportCard
            title="Jobs by provider"
            description="Busiest first. The time is from created to completed."
            legend={
              <div className="hidden md:block">
                <Legend
                  items={[
                    { name: "Completed", colour: "bg-finished" },
                    { name: "Accepted", colour: "bg-accepted" },
                  ]}
                />
              </div>
            }
          >
            <ProviderJobs providers={data.providers} />
          </ReportCard>
        </>
      )}
    </div>
  );
}
