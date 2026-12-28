/** The product name, with a mark that shows a route from pickup to destination. */
export function Brand() {
  return (
    <span className="flex items-center shrink-0 gap-2.5 font-semibold whitespace-nowrap text-sidebar-foreground">
      <svg aria-hidden viewBox="0 0 28 28" className="size-7 shrink-0">
        <rect width="28" height="28" rx="6" className="fill-sidebar-mark" />
        <path
          d="M9 19.5h5.5a5.5 5.5 0 0 0 0-11H19"
          strokeWidth="2.5"
          className="fill-none stroke-sidebar"
        />
        <circle cx="9" cy="19.5" r="3" className="fill-sidebar" />
        <circle cx="19" cy="8.5" r="3" className="fill-sidebar" />
      </svg>
      Service Ops
    </span>
  );
}
