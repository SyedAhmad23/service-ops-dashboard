"use client";

import { cn } from "@/lib/cn";
import type { ConnectionState } from "./event-stream";
import { useConnectionState } from "./live-updates-provider";

const LABELS: Record<ConnectionState, string> = {
  connecting: "Connecting",
  live: "Live",
  reconnecting: "Reconnecting",
  offline: "Offline",
};

const DOT_COLOURS: Record<ConnectionState, string> = {
  connecting: "bg-status-cancelled",
  live: "bg-status-completed",
  reconnecting: "bg-status-pending",
  offline: "bg-danger",
};

export function ConnectionStatus() {
  const connection = useConnectionState();
  return (
    <span role="status" className="inline-flex items-center gap-2 whitespace-nowrap">
      <span aria-hidden className={cn("size-2 rounded-full", DOT_COLOURS[connection])} />
      {LABELS[connection]}
    </span>
  );
}
