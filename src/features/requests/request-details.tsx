"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { ErrorNotice } from "@/components/error-notice";
import { ExactTime } from "@/components/relative-time";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiRequestError } from "@/lib/api-client";
import type { Role } from "@/shared/auth";
import type { Coordinates } from "@/shared/coordinates";
import type { ServiceRequest } from "@/shared/service-request";
import { CancelRequest } from "./cancel-request";
import { useRequest } from "./queries";
import { StatusLabel } from "./status-label";

export function RequestDetails({ id, role }: { id: string; role: Role }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const { data: request, error, isError, isFetching, refetch } = useRequest(id);

  if (isMissing(error)) {
    return (
      <div className="space-y-3">
        <h1 className="text-lg font-semibold">Request not found</h1>
        <p>There is no request with the ID {id}.</p>
        <BackLink />
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-4">
      <BackLink />
      <div className="flex min-h-8 flex-wrap items-center gap-x-4 gap-y-2">
        <h1 ref={headingRef} tabIndex={-1} className="text-lg font-semibold tabular-nums">
          {id}
        </h1>
        <span role="status">{request && <StatusLabel status={request.status} />}</span>
        <div className="flex flex-wrap items-center gap-3 sm:ml-auto">
          {role === "viewer" ? (
            <p className="text-ink-muted">Read-only access. Only an admin can cancel requests.</p>
          ) : (
            request && <CancelRequest request={request} focusAfterwards={headingRef} />
          )}
        </div>
      </div>

      {isError && (
        <ErrorNotice
          message="Couldn't load this request. Try again."
          onRetry={() => refetch()}
          isRetrying={isFetching}
          focusAfterwards={headingRef}
        />
      )}
      {(request || !isError) && <DetailsList request={request} />}
    </div>
  );
}

function DetailsList({ request }: { request: ServiceRequest | undefined }) {
  return (
    <dl
      aria-busy={!request}
      className="divide-y divide-line rounded border border-line bg-surface"
    >
      <Detail label="Customer">{request?.customer}</Detail>
      <Detail label="Provider">{request && (request.providerName ?? "Not assigned")}</Detail>
      <Detail label="Pickup">{request && <Position value={request.pickup} />}</Detail>
      <Detail label="Destination">{request && <Position value={request.destination} />}</Detail>
      <Detail label="Created">{request && <ExactTime value={request.createdAt} />}</Detail>
      <Detail label="Last updated">{request && <ExactTime value={request.updatedAt} />}</Detail>
    </dl>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-x-4 px-4 py-2.5 sm:grid-cols-[10rem_1fr]">
      <dt className="text-ink-muted">{label}</dt>
      <dd>{children ?? <Skeleton className="h-3 w-48 align-middle" />}</dd>
    </div>
  );
}

function Position({ value }: { value: Coordinates }) {
  return (
    <span className="tabular-nums">
      {value.lat.toFixed(5)}, {value.lng.toFixed(5)}
    </span>
  );
}

function BackLink() {
  return (
    <Link href="/" className="inline-block py-0.5 text-accent hover:underline">
      Back to requests
    </Link>
  );
}

function isMissing(error: Error | null): boolean {
  return (
    error instanceof ApiRequestError &&
    (error.code === "NOT_FOUND" || error.code === "INVALID_INPUT")
  );
}
