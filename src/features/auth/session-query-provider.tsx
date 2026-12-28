"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { createQueryClient } from "@/lib/query-client";
import { signInPath } from "./return-path";

export function SessionQueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(() =>
    createQueryClient(() => {
      const currentPath = window.location.pathname + window.location.search;
      window.location.replace(signInPath(currentPath, "expired"));
    }),
  );
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
