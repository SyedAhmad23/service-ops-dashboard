import {
  createColumnHelper,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type SortingState,
} from "@tanstack/react-table";
import Link from "next/link";
import { RelativeTime } from "@/components/relative-time";
import { Skeleton } from "@/components/ui/skeleton";
import {
  requestSortFieldSchema,
  type RequestListQuery,
  type ServiceRequest,
} from "@/shared/service-request";
import { changeListQuery } from "./list-query";
import { StatusLabel } from "./status-label";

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
        className="font-medium text-accent tabular-nums after:absolute after:inset-0"
      >
        {getValue()}
      </Link>
    ),
  }),
  column.accessor("customer", { header: "Customer" }),
  column.accessor("providerName", {
    id: "provider",
    header: "Provider",
    cell: ({ getValue }) => getValue() ?? <span className="text-ink-muted">Not assigned</span>,
  }),
  column.accessor("status", {
    header: "Status",
    cell: ({ getValue }) => <StatusLabel status={getValue()} />,
  }),
  column.accessor("createdAt", {
    header: "Created",
    sortDescFirst: true,
    cell: ({ getValue }) => <RelativeTime value={getValue()} />,
  }),
  column.accessor("updatedAt", {
    header: "Last updated",
    sortDescFirst: true,
    cell: ({ getValue }) => <RelativeTime value={getValue()} />,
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
    <table className="w-full table-fixed border-separate border-spacing-0">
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
                <th
                  key={header.id}
                  scope="col"
                  aria-sort={
                    direction ? (direction === "asc" ? "ascending" : "descending") : undefined
                  }
                  className="sticky top-12 z-10 border-b border-line bg-surface p-0 text-left font-medium text-ink-muted first:rounded-tl last:rounded-tr"
                >
                  <button
                    type="button"
                    onClick={header.column.getToggleSortingHandler()}
                    className="flex h-9 w-full items-center gap-1 px-2.5 whitespace-nowrap hover:text-ink lg:px-4 focus-visible:-outline-offset-2"
                  >
                    <table.FlexRender header={header} />
                    <span aria-hidden className="w-3 text-ink">
                      {direction && (direction === "asc" ? "↑" : "↓")}
                    </span>
                  </button>
                </th>
              );
            })}
          </tr>
        ))}
      </thead>
      <tbody>
        {requests
          ? table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="relative hover:bg-surface-hover">
                {row.getAllCells().map((cell) => (
                  <td
                    key={cell.id}
                    className="h-10 truncate border-b border-line px-2.5 lg:px-4 [tr:last-child>&]:border-b-0"
                  >
                    <table.FlexRender cell={cell} />
                  </td>
                ))}
              </tr>
            ))
          : Array.from({ length: query.pageSize }, (_, row) => (
              <tr key={row}>
                {columns.map((_, cell) => (
                  <td
                    key={cell}
                    className="h-10 border-b border-line px-2.5 lg:px-4 [tr:last-child>&]:border-b-0"
                  >
                    <Skeleton className="h-3 w-3/4 align-middle" />
                  </td>
                ))}
              </tr>
            ))}
      </tbody>
    </table>
  );
}
