import { useState, type RefObject } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import type { ServiceRequest } from "@/shared/service-request";
import { isNoLongerPending, useCancelRequest } from "./queries";

type CancelRequestProps = {
  request: ServiceRequest;
  // The button disappears once the request is cancelled, so focus needs somewhere else to go.
  focusAfterwards: RefObject<HTMLElement | null>;
};

export function CancelRequest({ request, focusAfterwards }: CancelRequestProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { mutate, reset, isPending, isSuccess, error } = useCancelRequest(request.id);
  const hasStatusChanged = isNoLongerPending(error);
  const isSettled = isSuccess || hasStatusChanged;

  function handleOpenChange(nextOpen: boolean) {
    if (isPending) return;
    if (nextOpen) reset();
    setIsOpen(nextOpen);
  }

  function confirm() {
    mutate(undefined, {
      onSuccess: () => setIsOpen(false),
      onError: (failure) => {
        if (isNoLongerPending(failure)) setIsOpen(false);
      },
    });
  }

  return (
    <>
      {/* Always rendered, so screen readers notice new text. Takes no space while empty. */}
      <p role="status" className="empty:absolute">
        {isSuccess && "Request cancelled."}
        {hasStatusChanged &&
          "This request changed before you could cancel it. The latest details are shown here."}
      </p>

      <AlertDialog open={isOpen} onOpenChange={handleOpenChange}>
        {request.status === "pending" && (
          <AlertDialogTrigger asChild>
            <Button
              variant="outline"
              className="border-destructive text-destructive hover:bg-destructive-soft"
            >
              Cancel request
            </Button>
          </AlertDialogTrigger>
        )}
        <AlertDialogContent
          onCloseAutoFocus={(event) => {
            if (!isSettled) return;
            event.preventDefault();
            focusAfterwards.current?.focus();
          }}
        >
          <AlertDialogTitle>Cancel request {request.id}?</AlertDialogTitle>
          <AlertDialogDescription>
            {request.customer} will not get a provider for this request. You can&apos;t undo this.
          </AlertDialogDescription>
          {error && !hasStatusChanged && (
            <p role="alert" className="rounded-md bg-destructive-soft px-3 py-2 text-destructive">
              Couldn&apos;t cancel the request. Try again.
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-2">
            <AlertDialogCancel asChild>
              <Button variant="outline" disabled={isPending}>
                Keep request
              </Button>
            </AlertDialogCancel>
            <Button variant="destructive" disabled={isPending} onClick={confirm}>
              {isPending ? "Cancelling…" : error ? "Try again" : "Cancel request"}
            </Button>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
