"use client";

import { useQueryClient } from "@tanstack/react-query";
import { createContext, use, useEffect, useState, type ReactNode } from "react";
import type { ConnectionState } from "./event-stream";
import { startLiveUpdates } from "./live-updates";

const ConnectionContext = createContext<ConnectionState>("connecting");

export function LiveUpdatesProvider({ children }: { children: ReactNode }) {
  const client = useQueryClient();
  const [connection, setConnection] = useState<ConnectionState>("connecting");

  useEffect(() => startLiveUpdates(client, setConnection), [client]);

  return <ConnectionContext value={connection}>{children}</ConnectionContext>;
}

export function useConnectionState(): ConnectionState {
  return use(ConnectionContext);
}
