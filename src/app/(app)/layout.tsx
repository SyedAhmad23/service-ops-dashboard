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
        <TopBar user={user} />
        <main className="mx-auto max-w-7xl px-4 py-5">{children}</main>
      </LiveUpdatesProvider>
    </SessionQueryProvider>
  );
}
