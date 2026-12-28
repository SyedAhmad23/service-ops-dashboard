import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

// shadcn/ui wraps its table in a scroll container. This one does not, because a sticky header
// would then stick to the container and not to the page.
export function Table({ className, ...props }: ComponentProps<"table">) {
  return <table className={cn("w-full border-separate border-spacing-0", className)} {...props} />;
}

export function TableRow({ className, ...props }: ComponentProps<"tr">) {
  return <tr className={cn("transition-colors hover:bg-accent/60", className)} {...props} />;
}

export function TableHead({ className, ...props }: ComponentProps<"th">) {
  return (
    <th
      className={cn(
        "border-y border-border bg-muted p-0 text-left text-xs font-medium text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function TableCell({ className, ...props }: ComponentProps<"td">) {
  return (
    <td
      className={cn("h-10 truncate border-b border-border px-2.5 lg:px-4", className)}
      {...props}
    />
  );
}
