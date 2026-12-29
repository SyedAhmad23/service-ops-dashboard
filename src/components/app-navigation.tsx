"use client";

import { ChartColumnIcon, ClipboardListIcon, MapPinnedIcon, PinIcon, PinOffIcon } from "lucide-react";
import { useState } from "react";
import { Brand } from "@/components/brand";
import { NavLink } from "@/components/nav-link";
import { saveSidebarPin } from "@/components/sidebar-pin";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { SignOutButton } from "@/features/auth/sign-out-button";
import { ConnectionStatus } from "@/features/live/connection-status";
import type { User } from "@/shared/auth";

type AppNavigationProps = { user: User; isInitiallyPinned: boolean };

/**
 * A top bar on small screens. On wide screens it is a column of icons that opens over the page on
 * hover or keyboard focus. Pinning keeps it open and moves the page aside.
 */
export function AppNavigation({ user, isInitiallyPinned }: AppNavigationProps) {
  const [isPinned, setIsPinned] = useState(isInitiallyPinned);

  function togglePin() {
    setIsPinned(!isPinned);
    saveSidebarPin(!isPinned);
  }

  return (
    <header
      data-pinned={isPinned}
      className="group/nav z-20 bg-sidebar text-sidebar-foreground md:sticky md:top-0 lg:h-dvh lg:w-16 lg:shrink-0 lg:transition-[width] lg:duration-200 lg:ease-out lg:data-[pinned=true]:w-60 motion-reduce:transition-none"
    >
      <div className="flex flex-wrap items-center gap-x-6 px-4 md:h-14 md:flex-nowrap lg:absolute lg:inset-y-0 lg:left-0 lg:h-auto lg:w-16 lg:flex-col lg:items-stretch lg:overflow-hidden lg:bg-sidebar lg:px-3 lg:py-4 lg:transition-[width,box-shadow] lg:duration-200 lg:ease-out lg:group-data-[pinned=true]/nav:w-60 lg:hover:w-60 lg:hover:shadow-xl lg:has-focus-visible:w-60 lg:has-focus-visible:shadow-xl lg:group-data-[pinned=true]/nav:shadow-none motion-reduce:transition-none">
        <div className="flex items-center py-3 md:py-0 lg:h-9 lg:overflow-hidden lg:pl-1.5">
          <Brand />
          <Button
            variant="ghost"
            title={isPinned ? "Unpin the menu" : "Keep the menu open"}
            aria-pressed={isPinned}
            aria-label="Keep the menu open"
            onClick={togglePin}
            className="ml-auto hidden w-9 px-0 text-sidebar-muted outline-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:-outline-offset-2 lg:flex"
          >
            {isPinned ? <PinOffIcon /> : <PinIcon />}
          </Button>
        </div>
        <nav
          aria-label="Main"
          className="order-last -mx-1 flex w-full gap-1 pb-3 md:order-none md:mx-0 md:w-auto md:pb-0 lg:mt-6 lg:flex-col"
        >
          <NavLink href="/">
            <ClipboardListIcon />
            Dashboard
          </NavLink>
          <NavLink href="/live">
            <MapPinnedIcon />
            Live operations
          </NavLink>
          <NavLink href="/reports">
            <ChartColumnIcon />
            Reports
          </NavLink>
        </nav>
        <div className="ml-auto flex items-center gap-3 lg:mt-auto lg:ml-0 lg:flex-col lg:items-stretch lg:gap-4">
          <div className="flex lg:overflow-hidden lg:pl-3">
            <ConnectionStatus />
          </div>
          <div className="flex items-center gap-3 lg:overflow-hidden lg:border-t lg:border-sidebar-border lg:pt-4 lg:pl-1">
            <Avatar
              name={user.name}
              className="hidden bg-sidebar-accent text-sidebar-foreground sm:flex lg:size-8"
            />
            <div className="leading-tight lg:min-w-0 lg:flex-1">
              <p className="hidden truncate font-medium lg:block">{user.name}</p>
              <p className="text-sidebar-muted lg:text-xs">
                {user.role === "admin" ? "Admin" : "Viewer"}
              </p>
            </div>
            <SignOutButton />
          </div>
        </div>
      </div>
    </header>
  );
}
