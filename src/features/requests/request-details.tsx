"use client";

import { ArrowLeftIcon } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { ErrorNotice } from "@/components/error-notice";
import { ExactTime } from "@/components/relative-time";
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiRequestError } from "@/lib/api-client";
import type { Role } from "@/shared/auth";
import type { Coordinates } from "@/shared/coordinates";
import type { ServiceRequest } from "@/shared/service-request";
import { CancelRequest } from "./cancel-request";
import { useRequest } from "./queries";
import { RequestProgress } from "./request-progress";
import { StatusBadge } from "./status-label";

const MapSkeleton = () => <Skeleton className="block h-full" />;

// Leaflet reads `window` as soon as it is imported, so the server must never load it.
const RouteMap = dynamic(() => import("./route-map").then((module) => module.RouteMap), {
  ssr: false,
  loading: MapSkeleton,
});

export function RequestDetails({ id, role }: { id: string; role: Role }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const { data: request, error, isError, isFetching, refetch } = useRequest(id);

  if (isMissing(error)) {
    return (
      <div className="space-y-3">
        <BackLink />
        <h1 className="text-2xl font-semibold tracking-tight">Request not found</h1>
        <p>There is no request with the ID {id}.</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <BackLink />
        <div className="flex min-h-9 flex-wrap items-center gap-x-4 gap-y-2">
          <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-semibold tracking-tight">
            {id}
          </h1>
          <span role="status">{request && <StatusBadge status={request.status} />}</span>
          <div className="flex flex-wrap items-center gap-3 sm:ml-auto">
            {role === "viewer" ? (
              <p className="text-muted-foreground">
                Read-only access. Only an admin can cancel requests.
              </p>
            ) : (
              request && <CancelRequest request={request} focusAfterwards={headingRef} />
            )}
          </div>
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
      {(request || !isError) && (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_23rem]">
          <Card
            role="region"
            aria-label="Route map"
            className="h-72 sm:h-96 lg:h-[calc(100dvh-10.5rem)] lg:max-h-[46rem] lg:min-h-96"
          >
            {request ? (
              <RouteMap key={id} pickup={request.pickup} destination={request.destination} />
            ) : (
              <MapSkeleton />
            )}
          </Card>
          <div className="space-y-5">
            <DetailsList request={request} />
            <Card className="min-h-36">
              {request && <RequestProgress status={request.status} />}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

function DetailsList({ request }: { request: ServiceRequest | undefined }) {
  return (
    <Card>
      <dl aria-busy={!request} className="divide-y divide-border">
        <Detail label="Customer">
          {request && <span className="font-medium">{request.customer}</span>}
        </Detail>
        <Detail label="Provider">
          {request &&
            (request.providerName ? (
              <span className="flex items-center gap-2">
                <Avatar name={request.providerName} className="-my-1" />
                <span className="font-medium">{request.providerName}</span>
              </span>
            ) : (
              "Not assigned"
            ))}
        </Detail>
        <Detail label="Pickup">{request && <Position value={request.pickup} />}</Detail>
        <Detail label="Destination">{request && <Position value={request.destination} />}</Detail>
        <Detail label="Created">{request && <ExactTime value={request.createdAt} />}</Detail>
        <Detail label="Last updated">{request && <ExactTime value={request.updatedAt} />}</Detail>
      </dl>
    </Card>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] gap-x-3 px-5 py-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{children ?? <Skeleton className="h-3 w-36 align-middle" />}</dd>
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
    <Link
      href="/"
      className="inline-flex items-center gap-1.5 py-0.5 font-medium text-primary hover:underline"
    >
      <ArrowLeftIcon className="size-4" />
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
