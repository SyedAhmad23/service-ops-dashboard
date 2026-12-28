import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { ApiRequestError } from "./api-client";

export function createQueryClient(onSessionExpired: () => void): QueryClient {
  const handleError = (error: Error) => {
    if (error instanceof ApiRequestError && error.code === "UNAUTHENTICATED") {
      client.clear();
      onSessionExpired();
    }
  };

  const client = new QueryClient({
    queryCache: new QueryCache({ onError: handleError }),
    mutationCache: new MutationCache({ onError: handleError }),
    defaultOptions: {
      queries: {
        // A 4xx gives the same answer again, so only network and server errors get a retry.
        retry: (failureCount, error) =>
          failureCount < 1 && !(error instanceof ApiRequestError && error.status < 500),
      },
    },
  });
  return client;
}
