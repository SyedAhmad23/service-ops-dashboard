import { Button } from "@/components/ui/button";
import type { RequestListResponse } from "@/shared/service-request";
import { changeListQuery } from "./list-query";

export function ListPagination({
  pagination: { page, pageSize, totalItems, totalPages },
}: Pick<RequestListResponse, "pagination">) {
  const first = (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, totalItems);

  return (
    <nav
      aria-label="Request pages"
      className="flex flex-wrap items-center justify-between gap-3 text-ink-muted tabular-nums"
    >
      <span>
        {first}–{last} of {totalItems}
      </span>
      <span className="flex items-center gap-2">
        <PageButton label="Previous" target={page - 1} isAvailable={page > 1} />
        <span>
          Page {page} of {totalPages}
        </span>
        <PageButton label="Next" target={page + 1} isAvailable={page < totalPages} />
      </span>
    </nav>
  );
}

// aria-disabled rather than disabled, so keyboard focus is not lost on the first and last page.
function PageButton(props: { label: string; target: number; isAvailable: boolean }) {
  return (
    <Button
      variant="outline"
      aria-disabled={!props.isAvailable}
      onClick={() => {
        if (props.isAvailable) changeListQuery({ page: props.target });
      }}
    >
      {props.label}
    </Button>
  );
}
