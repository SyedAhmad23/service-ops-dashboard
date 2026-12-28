import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { AppNavigation } from "@/components/app-navigation";
import { SIDEBAR_PIN_COOKIE } from "@/components/sidebar-pin";
import { SessionQueryProvider } from "@/features/auth/session-query-provider";
import { LiveUpdatesProvider } from "@/features/live/live-updates-provider";
import { requirePageSession } from "@/server/page-session";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const { user } = await requirePageSession();
  const isSidebarPinned = (await cookies()).get(SIDEBAR_PIN_COOKIE)?.value === "true";

  return (
    <SessionQueryProvider>
      <LiveUpdatesProvider>
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-40 focus:rounded-md focus:bg-card focus:px-3 focus:py-2 focus:text-primary"
        >
          Skip to content
        </a>
        <div className="lg:flex">
          <AppNavigation user={user} isInitiallyPinned={isSidebarPinned} />
          <main
            id="content"
            tabIndex={-1}
            className="max-w-[110rem] min-w-0 flex-1 px-4 py-5 outline-none lg:px-8 lg:py-6"
          >
            {children}
          </main>
        </div>
      </LiveUpdatesProvider>
    </SessionQueryProvider>
  );
}
