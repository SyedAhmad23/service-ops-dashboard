"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function NavLink({ href, children }: { href: string; children: ReactNode }) {
  const isCurrent = usePathname() === href;
  return (
    <Link
      href={href}
      aria-current={isCurrent ? "page" : undefined}
      className="flex h-9 items-center gap-3 overflow-hidden rounded-md px-2 font-medium md:px-3 whitespace-nowrap text-sidebar-muted outline-sidebar-foreground transition-colors focus-visible:-outline-offset-2 hover:text-sidebar-foreground aria-[current=page]:bg-sidebar-accent aria-[current=page]:text-sidebar-foreground aria-[current=page]:[&>svg]:text-sidebar-mark [&>svg]:hidden [&>svg]:size-4 [&>svg]:shrink-0 md:[&>svg]:block"
    >
      {children}
    </Link>
  );
}
