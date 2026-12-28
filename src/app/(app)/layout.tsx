import type { ReactNode } from "react";
import { TopBar } from "@/components/top-bar";
import { SessionQueryProvider } from "@/features/auth/session-query-provider";
import { requirePageSession } from "@/server/page-session";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const { user } = await requirePageSession();

  return (
    <SessionQueryProvider>
      <TopBar user={user} />
      <main className="mx-auto max-w-7xl px-4 py-5">{children}</main>
    </SessionQueryProvider>
  );
}
