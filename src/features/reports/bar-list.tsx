import { cn } from "@/lib/cn";

type Bar = {
  label: string;
  // Says every number in words, so the bar itself can stay hidden from screen readers.
  summary: string;
  parts: { value: number; colour: string }[];
};

/** Horizontal bars on one shared scale: the longest bar fills the width. */
export function BarList({ label, bars }: { label: string; bars: Bar[] }) {
  const longest = Math.max(1, ...bars.map(total));

  return (
    <ul aria-label={label} className="space-y-4">
      {bars.map((bar) => (
        <li key={bar.label}>
          <p className="flex flex-wrap justify-between gap-x-4">
            <span className="font-medium">{bar.label}</span>
            <span className="text-muted-foreground tabular-nums">{bar.summary}</span>
          </p>
          <div aria-hidden className="mt-1.5 h-2.5 rounded-r-sm bg-accent">
            <div
              className="flex h-full gap-0.5 overflow-hidden rounded-r-sm bg-card transition-[width] duration-300 motion-reduce:transition-none"
              style={{ width: `${(total(bar) / longest) * 100}%` }}
            >
              {bar.parts
                .filter((part) => part.value > 0)
                .map((part) => (
                  <div
                    key={part.colour}
                    className={cn("h-full", part.colour)}
                    style={{ flexGrow: part.value }}
                  />
                ))}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

function total(bar: Bar): number {
  return bar.parts.reduce((sum, part) => sum + part.value, 0);
}
