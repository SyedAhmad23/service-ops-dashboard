import { useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import type { ReportPeriod } from "@/shared/report";

// From the baseline up. Finished work is neutral, so the colour shows what is still open.
export const ACTIVITY_SERIES = [
  { key: "finished", name: "Finished", colour: "bg-finished" },
  { key: "accepted", name: "Accepted", colour: "bg-accepted" },
  { key: "pending", name: "Pending", colour: "bg-pending" },
] as const;

const PERIOD_MS = 2 * 3_600_000;

/** Stacked columns. Point at one, or focus the chart and use the arrow keys, to see its numbers. */
export function ActivityChart({ periods }: { periods: ReportPeriod[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const lastIndex = periods.length - 1;
  // An even maximum, so the line in the middle is a whole number too.
  const axisMax = Math.max(2, 2 * Math.ceil(Math.max(...periods.map(total)) / 2));

  function moveWithArrows(event: KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    setActiveIndex(Math.min(lastIndex, Math.max(0, (activeIndex ?? lastIndex) + step)));
  }

  return (
    <div
      role="group"
      aria-label="Chart. Use the left and right arrow keys to see each period."
      tabIndex={0}
      onKeyDown={moveWithArrows}
      onFocus={() => setActiveIndex(activeIndex ?? lastIndex)}
      onBlur={() => setActiveIndex(null)}
      onPointerLeave={() => setActiveIndex(null)}
      className="mx-5 mb-4 flex min-h-64 flex-1 flex-col rounded-sm pt-2 pl-6"
    >
      <div className="relative flex-1">
        {[0, axisMax / 2, axisMax].map((tick) => (
          <div
            key={tick}
            aria-hidden
            style={{ bottom: `${(tick / axisMax) * 100}%` }}
            className="absolute inset-x-0 border-t border-border"
          >
            <span className="absolute -top-2 -left-6 text-xs text-muted-foreground tabular-nums">
              {tick}
            </span>
          </div>
        ))}
        <ul className="absolute inset-0 flex">
          {periods.map((period, index) => (
            <li
              key={period.start}
              onPointerEnter={() => setActiveIndex(index)}
              className={cn(
                "relative flex flex-1 items-end justify-center",
                index === activeIndex && "bg-accent/70",
              )}
            >
              <span className="sr-only">{describe(period)}</span>
              <div
                aria-hidden
                style={{ height: `${(total(period) / axisMax) * 100}%` }}
                className="flex w-3/5 max-w-7 flex-col-reverse gap-0.5 overflow-hidden rounded-t-sm transition-[height] duration-300 motion-reduce:transition-none"
              >
                {ACTIVITY_SERIES.filter(({ key }) => period[key] > 0).map(({ key, colour }) => (
                  <div key={key} style={{ flexGrow: period[key] }} className={colour} />
                ))}
              </div>
              {index === activeIndex && (
                <PeriodDetails
                  period={period}
                  className={index <= lastIndex / 2 ? "left-full ml-2" : "right-full mr-2"}
                />
              )}
            </li>
          ))}
        </ul>
      </div>
      <div aria-hidden className="mt-2 flex text-xs text-muted-foreground tabular-nums">
        {periods.map(({ start }, index) => (
          <span
            key={start}
            className={cn(
              // No width of its own, so a label wider than its column can't stretch the page.
              "flex w-0 flex-1 justify-center",
              // Phones have room for every third label.
              index % 3 !== 2 && "invisible sm:visible",
            )}
          >
            <span>{hour(Date.parse(start))}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function PeriodDetails({ period, className }: { period: ReportPeriod; className: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute top-1 z-10 w-36 rounded-md border border-border bg-card p-3 shadow-lg",
        className,
      )}
    >
      <p className="text-xs text-muted-foreground tabular-nums">{hours(period)}</p>
      {ACTIVITY_SERIES.toReversed().map(({ key, name, colour }) => (
        <p key={key} className="mt-1.5 flex items-center gap-2">
          <span className={cn("h-3 w-0.5 rounded-full", colour)} />
          <span className="text-muted-foreground">{name}</span>
          <span className="ml-auto font-semibold tabular-nums">{period[key]}</span>
        </p>
      ))}
    </div>
  );
}

function total({ pending, accepted, finished }: ReportPeriod): number {
  return pending + accepted + finished;
}

function describe(period: ReportPeriod): string {
  const { pending, accepted, finished } = period;
  return `${hours(period)}: ${pending} pending, ${accepted} accepted, ${finished} finished`;
}

function hours({ start }: ReportPeriod): string {
  return `${hour(Date.parse(start))} to ${hour(Date.parse(start) + PERIOD_MS)}`;
}

function hour(time: number): string {
  return new Date(time).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}
