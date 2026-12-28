"use client";

import { RefreshCwIcon, WifiIcon, WifiOffIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import type { ConnectionState } from "./event-stream";
import { useConnectionState } from "./live-updates-provider";

const LABELS: Record<ConnectionState, string> = {
  connecting: "Connecting",
  live: "Live",
  reconnecting: "Reconnecting",
  offline: "Offline",
};

// The closed sidebar shows only the icon, so the shape has to tell the states apart as well.
const ICONS = {
  connecting: RefreshCwIcon,
  live: WifiIcon,
  reconnecting: RefreshCwIcon,
  offline: WifiOffIcon,
};

const ICON_COLOURS: Record<ConnectionState, string> = {
  connecting: "text-sidebar-muted motion-safe:animate-spin",
  live: "text-signal-live",
  reconnecting: "text-signal-waiting motion-safe:animate-spin",
  offline: "text-signal-offline",
};

export function ConnectionStatus() {
  const connection = useConnectionState();
  const Icon = ICONS[connection];
  return (
    <span
      role="status"
      title={LABELS[connection]}
      className="inline-flex items-center gap-2 whitespace-nowrap lg:gap-3"
    >
      <Icon className={cn("size-4 shrink-0", ICON_COLOURS[connection])} />
      {LABELS[connection]}
    </span>
  );
}
