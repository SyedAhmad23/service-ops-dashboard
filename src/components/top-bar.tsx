import { NavLink } from "@/components/nav-link";
import { ConnectionStatus } from "@/features/live/connection-status";
import { SignOutButton } from "@/features/auth/sign-out-button";
import type { User } from "@/shared/auth";

export function TopBar({ user }: { user: User }) {
  return (
    <header className="z-20 border-b border-line bg-surface md:sticky md:top-0">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 px-4 md:h-12 md:flex-nowrap">
        <span className="py-3 font-semibold">Service Ops</span>
        <nav
          aria-label="Main"
          className="order-last -mx-3 flex h-10 w-full md:order-none md:mx-0 md:h-full md:w-auto"
        >
          <NavLink href="/">Dashboard</NavLink>
          <NavLink href="/live">Live operations</NavLink>
        </nav>
        <div className="ml-auto flex items-center gap-3 md:gap-5">
          <ConnectionStatus />
          <span>
            <span className="hidden sm:inline">{user.name} </span>
            <span className="text-ink-muted">{user.role === "admin" ? "Admin" : "Viewer"}</span>
          </span>
          <SignOutButton />
        </div>
      </div>
    </header>
  );
}
