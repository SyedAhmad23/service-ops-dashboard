"use client";

import { formatExactTime, formatRelativeTime } from "@/lib/relative-time";
import { useNow } from "@/lib/use-now";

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
