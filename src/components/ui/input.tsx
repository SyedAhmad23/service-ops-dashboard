import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      // 16px on phones, because iOS zooms in on smaller inputs.
      className={cn(
        "h-9 w-full min-w-0 rounded-md border border-input bg-card px-3 text-base placeholder:text-muted-foreground aria-invalid:border-destructive md:text-sm",
        className,
      )}
      {...props}
    />
  );
}
