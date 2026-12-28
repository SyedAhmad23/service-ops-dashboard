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
        <Button
          variant="outline"
          disabled={page <= 1}
          onClick={() => changeListQuery({ page: page - 1 })}
        >
          Previous
        </Button>
        <span>
          Page {page} of {totalPages}
        </span>
        <Button
          variant="outline"
          disabled={page >= totalPages}
          onClick={() => changeListQuery({ page: page + 1 })}
        >
          Next
        </Button>
      </span>
    </nav>
  );
}
