import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";

// Shown by each page's loading.tsx while the server prepares the page. They have the same sizes as
// the real screens, so nothing moves when the content arrives.

export function DashboardSkeleton() {
  return (
    <div className="space-y-5">
      <LoadingNote />
      <Skeleton className="block h-8 w-32" />
      <Card className="grid grid-cols-2 gap-1.5 p-1.5 sm:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="flex h-24 flex-col justify-between px-3.5 py-3">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-6 w-10" />
            <Skeleton className="h-1 w-full" />
          </div>
        ))}
      </Card>
      <Card>
        <div className="px-4 py-3 md:px-2.5 lg:px-4">
          <Skeleton className="block h-9 w-full sm:w-80" />
        </div>
        {Array.from({ length: 10 }, (_, index) => (
          <div key={index} className="flex h-10 items-center gap-6 border-t border-border px-4">
            <Skeleton className="h-3 w-20 shrink-0" />
            <Skeleton className="h-3 flex-1" />
            <Skeleton className="hidden h-3 flex-1 md:block" />
            <Skeleton className="h-6 w-20 shrink-0 rounded-full" />
            <Skeleton className="hidden h-3 flex-1 md:block" />
          </div>
        ))}
      </Card>
    </div>
  );
}

export function DetailsSkeleton() {
  return (
    <div className="space-y-5">
      <LoadingNote />
      <div className="space-y-2">
        <Skeleton className="block h-6 w-36" />
        <Skeleton className="block h-9 w-52" />
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_23rem]">
        <Skeleton className="block h-72 sm:h-96 lg:h-[calc(100dvh-10.5rem)] lg:max-h-[46rem] lg:min-h-96" />
        <Card className="divide-y divide-border">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="flex h-12 items-center gap-8 px-5">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-3 w-36" />
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

export function LiveSkeleton() {
  return (
    <div className="space-y-5">
      <LoadingNote />
      <Skeleton className="block h-8 w-44" />
      <Skeleton className="block h-[45vh] min-h-72 lg:h-[calc(100dvh-6.25rem)] lg:min-h-[32rem]" />
    </div>
  );
}

export function ReportsSkeleton() {
  return (
    <div className="space-y-5">
      <LoadingNote />
      <Skeleton className="block h-8 w-28" />
      <ReportContentSkeleton />
    </div>
  );
}

// The column heights are in percent.
const CHART_COLUMNS = [45, 70, 60, 80, 65, 85, 55, 75, 90, 70, 80, 60];

export function ReportContentSkeleton() {
  return (
    <>
      <Card className="grid grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-[7.0625rem] space-y-3 px-5 py-4">
            <Skeleton className="block h-4 w-24" />
            <Skeleton className="block h-6 w-28 max-w-full" />
            <Skeleton className="block h-3 w-20" />
          </div>
        ))}
      </Card>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <Card>
          <CardTitleSkeleton />
          <div className="mx-5 flex h-72 items-end justify-around border-b border-border">
            {CHART_COLUMNS.map((height, index) => (
              <div key={index} style={{ height: `${height}%` }} className="w-3/5 max-w-7 px-px">
                <Skeleton className="block size-full rounded-b-none" />
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <CardTitleSkeleton />
          <SkeletonRows count={5} className="h-14" />
          <SkeletonRows count={1} className="h-12" />
        </Card>
      </div>
      <Card>
        <CardTitleSkeleton />
        <SkeletonRows count={7} className="h-12" />
      </Card>
    </>
  );
}

function CardTitleSkeleton() {
  return (
    <div className="h-[4.875rem] space-y-2.5 px-5 pt-5">
      <Skeleton className="block h-4 w-48 max-w-full" />
      <Skeleton className="block h-3 w-36" />
    </div>
  );
}

function SkeletonRows({ count, className }: { count: number; className: string }) {
  return Array.from({ length: count }, (_, index) => (
    <div
      key={index}
      className={cn("flex items-center justify-between border-t border-border px-5", className)}
    >
      <Skeleton className="h-3 w-28" />
      <Skeleton className="h-3 w-16" />
    </div>
  ));
}

function LoadingNote() {
  return (
    <p role="status" className="sr-only">
      Loading
    </p>
  );
}
