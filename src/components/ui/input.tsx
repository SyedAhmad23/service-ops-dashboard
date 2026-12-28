import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      // 16px on phones, because iOS zooms in on smaller inputs.
      className={cn(
        "h-9 w-full min-w-0 rounded border border-line-strong bg-surface px-3 text-base placeholder:text-ink-muted aria-invalid:border-danger md:h-8 md:text-sm",
        className,
      )}
      {...props}
    />
  );
}
