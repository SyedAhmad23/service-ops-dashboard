import { Avatar } from "@/components/ui/avatar";
import { Table, TableCell, TableHead, TableRow } from "@/components/ui/table";
import { formatDuration } from "@/lib/duration";
import type { ReportResponse } from "@/shared/report";

export function ProviderJobs({ providers }: { providers: ReportResponse["providers"] }) {
  if (providers.length === 0) {
    return <p className="border-t border-border px-5 py-16 text-center">There are no providers yet.</p>;
  }
  const mostJobs = Math.max(1, ...providers.map((p) => p.accepted + p.completed));

  return (
    <Table className="[&_tr:last-child>td]:border-b-0">
      <caption className="sr-only">Jobs by provider</caption>
      <thead>
        <tr>
          <TableHead scope="col" className="h-9 pl-5">
            Provider
          </TableHead>
          <TableHead aria-hidden className="hidden w-1/2 md:table-cell" />
          <TableHead scope="col" className="pr-2.5 pl-1 text-right lg:px-4">
            Accepted
          </TableHead>
          <TableHead scope="col" className="pr-5 pl-1 text-right sm:pr-2.5 lg:px-4">
            Completed
          </TableHead>
          <TableHead scope="col" className="hidden pr-5 text-right whitespace-nowrap sm:table-cell">
            Average time
          </TableHead>
        </tr>
      </thead>
      <tbody>
        {providers.map(({ id, name, accepted, completed, averageCompletionMinutes }) => {
          const averageTime =
            averageCompletionMinutes === null ? "–" : formatDuration(averageCompletionMinutes);
          return (
            <TableRow key={id}>
              <TableCell className="h-12 pl-5 lg:pl-5">
                <span className="flex items-center gap-2.5">
                  <Avatar name={name} className="hidden min-[360px]:flex" />
                  <span>
                    <span className="block font-medium">{name}</span>
                    <span className="block text-xs text-muted-foreground sm:hidden">
                      {averageTime} on average
                    </span>
                  </span>
                </span>
              </TableCell>
              <TableCell aria-hidden className="hidden md:table-cell">
                <span
                  style={{ width: `${((accepted + completed) / mostJobs) * 100}%` }}
                  className="flex h-2 gap-0.5 overflow-hidden rounded-r-sm transition-[width] duration-300 motion-reduce:transition-none"
                >
                  {completed > 0 && <span style={{ flexGrow: completed }} className="bg-finished" />}
                  {accepted > 0 && <span style={{ flexGrow: accepted }} className="bg-accepted" />}
                </span>
              </TableCell>
              <TableCell className="text-right tabular-nums">{accepted}</TableCell>
              <TableCell className="pr-5 text-right tabular-nums sm:pr-2.5 lg:pr-4">
                {completed}
              </TableCell>
              <TableCell className="hidden pr-5 text-right tabular-nums sm:table-cell lg:pr-5">
                {averageTime}
              </TableCell>
            </TableRow>
          );
        })}
      </tbody>
    </Table>
  );
}
