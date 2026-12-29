import { Card } from "@/components/ui/card";
import { formatDuration } from "@/lib/duration";
import { useNow } from "@/lib/use-now";
import type { ReportResponse } from "@/shared/report";

type ReportSummaryProps = Pick<ReportResponse, "summary" | "longestWaiting">;

export function ReportSummary({ summary, longestWaiting }: ReportSummaryProps) {
  const now = useNow();
  const [oldest] = longestWaiting;
  const { pending, completed, cancelled } = summary;
  const finished = completed + cancelled;

  const figures = [
    {
      label: "Longest wait",
      value: oldest && now ? formatDuration((now - Date.parse(oldest.createdAt)) / 60_000) : null,
      note: oldest ? `${oldest.id}, ${oldest.customer}` : "Nothing is pending",
    },
    {
      label: "Average wait",
      value: summary.averageWaitMinutes === null ? null : formatDuration(summary.averageWaitMinutes),
      note: `${pending} pending`,
    },
    {
      label: "Average completion",
      value:
        summary.averageCompletionMinutes === null
          ? null
          : formatDuration(summary.averageCompletionMinutes),
      note: `${completed} completed`,
    },
    {
      label: "Completion rate",
      value: finished === 0 ? null : `${Math.round((completed / finished) * 100)}%`,
      note: `${completed} of ${finished} finished requests`,
    },
  ];

  return (
    <Card>
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[7px] bg-border lg:grid-cols-4">
        {figures.map(({ label, value, note }) => (
          <div key={label} className="bg-card px-4 py-4 sm:px-5">
            <dt className="font-medium text-muted-foreground">{label}</dt>
            <dd className="mt-1.5 text-lg font-semibold tracking-tight min-[360px]:text-xl sm:text-2xl">
              {value ?? "–"}
            </dd>
            <dd className="mt-1 text-muted-foreground">{note}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
