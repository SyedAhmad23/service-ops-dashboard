import type { QueryClient } from "@tanstack/react-query";
import { fetchSession } from "@/features/auth/api";
import { providerKeys, requestKeys, sessionKeys } from "@/lib/query-keys";
import { openEventStream, type ConnectionState } from "./event-stream";
import { applyLiveEvent } from "./live-cache";

const LIST_REFETCH_DELAY_MS = 500;

/** Connects the event stream to the query cache. Returns a function that stops it. */
export function startLiveUpdates(
  client: QueryClient,
  onStateChange: (state: ConnectionState) => void,
): () => void {
  let listRefetchTimer: ReturnType<typeof setTimeout> | undefined;

  const closeStream = openEventStream({
    onStateChange,
    // Events sent while we were disconnected are gone, so load everything again. This also runs on
    // the first connection, to cover changes made between the page load and now.
    onOpen: () => {
      void client.invalidateQueries({ queryKey: requestKeys.all });
      void client.invalidateQueries({ queryKey: providerKeys.all });
    },
    onEvent: (event) => {
      const isAccepted = applyLiveEvent(client, event);
      if (!isAccepted || event.type !== "request.updated") return;
      // Only the API knows which rows match the filters now, the new counts and the report.
      clearTimeout(listRefetchTimer);
      listRefetchTimer = setTimeout(() => {
        void client.invalidateQueries({ queryKey: requestKeys.lists });
        void client.invalidateQueries({ queryKey: requestKeys.report });
      }, LIST_REFETCH_DELAY_MS);
    },
    // Going through the query client means a 401 is handled like any other expired session.
    checkSession: () => client.query({ queryKey: sessionKeys.current, queryFn: fetchSession }),
  });

  return () => {
    closeStream();
    clearTimeout(listRefetchTimer);
  };
}
