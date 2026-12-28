import { Avatar as AvatarPrimitive } from "radix-ui";
import { cn } from "@/lib/cn";
import { initials } from "@/lib/initials";

/** Always shown next to the full name, so screen readers skip the initials. */
export function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <AvatarPrimitive.Root
      aria-hidden
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-[0.6875rem] font-semibold text-accent-foreground select-none",
        className,
      )}
    >
      <AvatarPrimitive.Fallback>{initials(name)}</AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}
