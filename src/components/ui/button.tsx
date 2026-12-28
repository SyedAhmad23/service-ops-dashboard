import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, MouseEvent } from "react";
import { cn } from "@/lib/cn";

const buttonVariants = cva(
  "inline-flex h-8 shrink-0 items-center justify-center rounded px-3 font-medium whitespace-nowrap transition-colors aria-disabled:cursor-not-allowed aria-disabled:opacity-60",
  {
    variants: {
      variant: {
        primary: "bg-accent text-white hover:bg-accent-hover",
        outline: "border border-line-strong bg-surface text-ink hover:bg-surface-hover",
        danger: "bg-danger text-white hover:bg-danger-hover",
        ghost: "text-accent hover:bg-accent-soft",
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
