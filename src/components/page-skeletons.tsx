import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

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
      <ReportCardsSkeleton />
    </div>
  );
}

export function ReportCardsSkeleton() {
  return (
    <div className="grid items-start gap-5 lg:grid-cols-2">
      {[4, 6].map((rowCount) => (
        <Card key={rowCount} className="p-5">
          <Skeleton className="block h-5 w-44" />
          <Skeleton className="mt-2 block h-4 w-64 max-w-full" />
          <div className="mt-6 space-y-5">
            {Array.from({ length: rowCount }, (_, index) => (
              <div key={index} className="space-y-2">
                <Skeleton className="block h-4 w-32" />
                <Skeleton className="block h-2.5 w-full" />
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}

function LoadingNote() {
  return (
    <p role="status" className="sr-only">
      Loading
    </p>
  );
}
