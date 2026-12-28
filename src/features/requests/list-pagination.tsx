import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import type { RequestListResponse } from "@/shared/service-request";
import { changeListQuery } from "./list-query";

const PAGE_SIZES = [10, 20, 50];

type ListPaginationProps = Pick<RequestListResponse, "pagination"> & {
  // From the URL. The old page stays visible while a new size loads, so `pagination` is behind.
  selectedPageSize: number;
};

export function ListPagination({
  pagination: { page, pageSize, totalItems, totalPages },
  selectedPageSize,
}: ListPaginationProps) {
  const first = (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, totalItems);
  // A shared link can hold a size that is not in the list.
  const sizes = PAGE_SIZES.includes(selectedPageSize)
    ? PAGE_SIZES
    : [...PAGE_SIZES, selectedPageSize].sort((a, b) => a - b);

  return (
    <nav
      aria-label="Request pages"
      className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-2.5 md:px-2.5 lg:px-4 text-muted-foreground tabular-nums"
    >
      <span className="flex items-center gap-2">
        <label htmlFor="page-size">Rows per page</label>
        <Select
          id="page-size"
          value={String(selectedPageSize)}
          options={sizes.map((size) => ({ value: String(size), label: String(size) }))}
          onChange={(size) => changeListQuery({ pageSize: Number(size) })}
          className="w-18"
        />
      </span>
      <span className="sm:mr-auto">
        {first}–{last} of {totalItems}
      </span>
      <span className="flex items-center gap-2">
        <Button
          variant="outline"
          className="max-[359px]:px-2"
          disabled={page <= 1}
          onClick={() => changeListQuery({ page: page - 1 })}
        >
          <ChevronLeftIcon />
          Previous
        </Button>
        <span className="whitespace-nowrap">
          Page {page} of {totalPages}
        </span>
        <Button
          variant="outline"
          className="max-[359px]:px-2"
          disabled={page >= totalPages}
          onClick={() => changeListQuery({ page: page + 1 })}
        >
          Next
          <ChevronRightIcon />
        </Button>
      </span>
    </nav>
  );
}
