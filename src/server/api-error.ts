import { NextResponse } from "next/server";
import { ZodError } from "zod";
import type { ApiErrorCode, ApiErrorResponse } from "@/shared/api-error";

const HTTP_STATUS: Record<ApiErrorCode, number> = {
  INVALID_INPUT: 400,
  INVALID_CREDENTIALS: 401,
  UNAUTHENTICATED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  REQUEST_NOT_PENDING: 409,
  INTERNAL_ERROR: 500,
};

export class ApiError extends Error {
  constructor(
    readonly code: ApiErrorCode,
    message: string,
  ) {
    super(message);
  }
}

/** Runs a route handler and turns anything it throws into the shared error shape. */
export async function respond(handler: () => Response | Promise<Response>): Promise<Response> {
  try {
    return await handler();
  } catch (error) {
    if (error instanceof ApiError) return errorResponse(error.code, error.message);
    if (error instanceof ZodError) return errorResponse("INVALID_INPUT", describeIssue(error));
    // The client gets a generic message, so the server log is the only place the cause survives.
    console.error(error);
    return errorResponse("INTERNAL_ERROR", "Something went wrong. Try again.");
  }
}

function errorResponse(code: ApiErrorCode, message: string): Response {
  const body: ApiErrorResponse = { error: { code, message } };
  return NextResponse.json(body, { status: HTTP_STATUS[code] });
}

function describeIssue(error: ZodError): string {
  const issue = error.issues[0];
  if (!issue) return "Invalid input";
  const field = issue.path.join(".");
  return field ? `${field}: ${issue.message}` : issue.message;
}
