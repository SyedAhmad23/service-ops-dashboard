"use client";

import { formatExactTime, formatRelativeTime } from "@/lib/relative-time";
import { useNow } from "@/lib/use-now";

/** For places with room to show the exact time next to the relative one. */
export function ExactTime({ value }: { value: string }) {
  const now = useNow();
  if (now === null) return <time dateTime={value}>{value}</time>;
  return (
    <time dateTime={value} className="tabular-nums">
      {formatExactTime(value)}{" "}
      <span className="block text-muted-foreground">{formatRelativeTime(value, now)}</span>
    </time>
  );
}

export function RelativeTime({ value }: { value: string }) {
  const now = useNow();
  // The server does not know the reader's clock or time zone, so it renders the raw value.
  if (now === null) return <time dateTime={value}>{value}</time>;
  return (
    <time dateTime={value} title={formatExactTime(value)} className="tabular-nums">
      {formatRelativeTime(value, now)}
    </time>
  );
}
