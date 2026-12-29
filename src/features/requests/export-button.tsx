import { DownloadIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { RequestListQuery } from "@/shared/service-request";
import { useExportRequests } from "./queries";

type ExportButtonProps = { query: RequestListQuery; isListEmpty: boolean };

/** Downloads every request that matches the filters, not only the rows on this page. */
export function ExportButton({ query, isListEmpty }: ExportButtonProps) {
  const { mutate, isPending, isError } = useExportRequests();

  return (
    <div className="ml-auto flex flex-wrap items-center justify-end gap-x-3 gap-y-2 sm:ml-0">
      <p role="status" className="text-destructive">
        {isError && "Couldn't export requests. Try again."}
      </p>
      <Button
        variant="outline"
        disabled={isPending || isListEmpty}
        onClick={() => mutate(query, { onSuccess: saveFile })}
      >
        <DownloadIcon />
        {isPending ? "Exporting…" : "Export CSV"}
      </Button>
    </div>
  );
}

function saveFile(file: Blob) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "requests.csv";
  link.click();
  URL.revokeObjectURL(url);
}
