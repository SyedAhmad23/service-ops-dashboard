import {
  createColumnHelper,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type SortingState,
} from "@tanstack/react-table";
import { ArrowDownIcon, ArrowUpIcon, ChevronRightIcon, ChevronsUpDownIcon } from "lucide-react";
import Link from "next/link";
import { RelativeTime } from "@/components/relative-time";
import { Avatar } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableCell, TableHead, TableRow } from "@/components/ui/table";
import {
  requestSortFieldSchema,
  type RequestListQuery,
  type ServiceRequest,
} from "@/shared/service-request";
import { changeListQuery } from "./list-query";
import { StatusBadge } from "./status-label";

const features = tableFeatures({ rowSortingFeature });
const column = createColumnHelper<typeof features, ServiceRequest>();
const NO_ROWS: ServiceRequest[] = [];

// Column IDs are the API's sort fields.
const columns = column.columns([
  column.accessor("id", {
    header: "Request ID",
    // The link covers the whole row, so a click anywhere opens the request.
    cell: ({ getValue }) => (
      <Link
        href={`/requests/${getValue()}`}
        className="font-semibold text-primary group-hover:underline after:absolute after:inset-0"
      >
        {getValue()}
      </Link>
    ),
  }),
  column.accessor("customer", {
    header: "Customer",
    cell: ({ getValue }) => getValue(),
  }),
  column.accessor("providerName", {
    id: "provider",
    header: "Provider",
    cell: ({ getValue }) => {
      const name = getValue();
      if (!name) return <span className="text-muted-foreground">Not assigned</span>;
      return (
        <span className="flex items-center gap-2">
          <Avatar name={name} className="hidden size-6 text-[0.625rem] lg:flex" />
          <span className="truncate">{name}</span>
        </span>
      );
    },
  }),
  column.accessor("status", {
    header: "Status",
    cell: ({ getValue }) => <StatusBadge status={getValue()} />,
  }),
  column.accessor("createdAt", {
    header: "Created",
    sortDescFirst: true,
    cell: ({ getValue }) => (
      <span className="text-muted-foreground">
        <RelativeTime value={getValue()} />
      </span>
    ),
  }),
  column.accessor("updatedAt", {
    header: "Last updated",
    sortDescFirst: true,
    cell: ({ getValue }) => (
      <span className="flex items-center justify-between gap-2 text-muted-foreground">
        <RelativeTime value={getValue()} />
        <ChevronRightIcon className="size-4 shrink-0 text-input transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
      </span>
    ),
  }),
]);

// Wide enough for the longest value in each column at 768px.
const COLUMN_WIDTHS = ["w-[16%]", "w-[20%]", "w-[17%]", "w-[16%]", "w-[14%]", "w-[17%]"];

type RequestTableProps = {
  requests: ServiceRequest[] | undefined;
  query: RequestListQuery;
};

export function RequestTable({ requests, query }: RequestTableProps) {
  const sorting: SortingState = [{ id: query.sort, desc: query.order === "desc" }];

  const table = useTable({
    features,
    columns,
    data: requests ?? NO_ROWS,
    getRowId: (request) => request.id,
    // The API sorts. The table only turns header clicks into a new sort order.
    manualSorting: true,
    enableSortingRemoval: false,
    enableMultiSort: false,
    sortDescFirst: false,
    state: { sorting },
    onSortingChange: (updater) => {
      const [next] = typeof updater === "function" ? updater(sorting) : updater;
      if (!next) return;
      changeListQuery({
        sort: requestSortFieldSchema.parse(next.id),
        order: next.desc ? "desc" : "asc",
      });
    },
  });

  return (
    <Table className="table-fixed">
      <caption className="sr-only">Service requests</caption>
      <colgroup>
        {COLUMN_WIDTHS.map((width, index) => (
          <col key={index} className={width} />
        ))}
      </colgroup>
      <thead>
        {table.getHeaderGroups().map((group) => (
          <tr key={group.id}>
            {group.headers.map((header) => {
              const direction = header.column.getIsSorted();
              return (
                <TableHead
                  key={header.id}
                  scope="col"
                  aria-sort={
                    direction ? (direction === "asc" ? "ascending" : "descending") : undefined
                  }
                  className="sticky top-14 z-10 lg:top-0"
                >
                  <button
                    type="button"
                    onClick={header.column.getToggleSortingHandler()}
                    className="group/sort flex h-9 w-full items-center gap-1 px-2.5 whitespace-nowrap hover:text-foreground focus-visible:-outline-offset-2 lg:px-4 in-aria-[sort]:font-semibold in-aria-[sort]:text-foreground"
                  >
                    <table.FlexRender header={header} />
                    {!direction && (
                      <ChevronsUpDownIcon className="size-3.5 opacity-0 transition-opacity group-hover/sort:opacity-100 group-focus-visible/sort:opacity-100" />
                    )}
                    {direction === "asc" && <ArrowUpIcon className="size-3.5 text-primary" />}
                    {direction === "desc" && <ArrowDownIcon className="size-3.5 text-primary" />}
                  </button>
                </TableHead>
              );
            })}
          </tr>
        ))}
      </thead>
      <tbody>
        {requests
          ? table.getRowModel().rows.map((row) => (
              <TableRow key={row.id} className="group relative">
                {row.getAllCells().map((cell) => (
                  <TableCell key={cell.id}>
                    <table.FlexRender cell={cell} />
                  </TableCell>
                ))}
              </TableRow>
            ))
          : Array.from({ length: query.pageSize }, (_, row) => (
              <TableRow key={row}>
                {columns.map((_, cell) => (
                  <TableCell key={cell}>
                    <Skeleton className="h-3 w-3/4 align-middle" />
                  </TableCell>
                ))}
              </TableRow>
            ))}
      </tbody>
    </Table>
  );
}
