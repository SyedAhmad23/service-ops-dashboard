import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, MouseEvent } from "react";
import { cn } from "@/lib/cn";

const buttonVariants = cva(
  "inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-md px-3.5 font-medium whitespace-nowrap transition-colors aria-disabled:cursor-not-allowed aria-disabled:opacity-50 [&>svg]:size-4",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:bg-primary-hover",
        outline: "border border-input bg-card text-foreground hover:bg-muted",
        destructive: "bg-destructive text-white hover:bg-destructive-hover",
        ghost: "text-primary hover:bg-accent",
      },
    },
    defaultVariants: { variant: "primary" },
  },
);

type ButtonProps = Omit<ComponentProps<"button">, "aria-disabled"> &
  VariantProps<typeof buttonVariants>;

/**
 * A disabled button stays focusable. The browser drops keyboard focus when a focused button gets
 * the `disabled` attribute, so this uses `aria-disabled` and ignores the click instead.
 */
export function Button({
  className,
  variant,
  type = "button",
  disabled = false,
  onClick,
  ...props
}: ButtonProps) {
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (disabled) event.preventDefault();
    else onClick?.(event);
  }

  return (
    <button
      type={type}
      aria-disabled={disabled}
      onClick={handleClick}
      className={cn(buttonVariants({ variant }), className)}
      {...props}
    />
  );
}
