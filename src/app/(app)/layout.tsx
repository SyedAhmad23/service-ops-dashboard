import type { ReactNode } from "react";
import { TopBar } from "@/components/top-bar";
import { SessionQueryProvider } from "@/features/auth/session-query-provider";
import { LiveUpdatesProvider } from "@/features/live/live-updates-provider";
import { requirePageSession } from "@/server/page-session";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const { user } = await requirePageSession();

  return (
    <SessionQueryProvider>
      <LiveUpdatesProvider>
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-40 focus:rounded focus:bg-surface focus:px-3 focus:py-2 focus:text-accent"
        >
          Skip to content
        </a>
        <TopBar user={user} />
        <main id="content" tabIndex={-1} className="mx-auto max-w-7xl px-4 py-5 outline-none">
          {children}
        </main>
      </LiveUpdatesProvider>
    </SessionQueryProvider>
  );
}
