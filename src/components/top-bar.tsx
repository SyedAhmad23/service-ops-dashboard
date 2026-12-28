import { NavLink } from "@/components/nav-link";
import { SignOutButton } from "@/features/auth/sign-out-button";
import type { User } from "@/shared/auth";

export function TopBar({ user }: { user: User }) {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface">
      <div className="mx-auto flex h-12 max-w-7xl items-center gap-4 px-4">
        <span className="font-semibold">Service Ops</span>
        <nav aria-label="Main" className="flex h-full">
          <NavLink href="/">Dashboard</NavLink>
        </nav>
        <div className="ml-auto flex items-center gap-2">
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
