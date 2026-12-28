import { apiErrorResponseSchema, type ApiErrorCode } from "@/shared/api-error";

export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    readonly code: ApiErrorCode,
    message: string,
  ) {
    super(message);
  }
}

export async function callApi(path: string, init?: RequestInit): Promise<Response> {
  const response = await fetch(path, init);
  if (response.ok) return response;

  const body = apiErrorResponseSchema.safeParse(await response.json().catch(() => null));
  throw body.success
    ? new ApiRequestError(response.status, body.data.error.code, body.data.error.message)
    : new ApiRequestError(response.status, "INTERNAL_ERROR", "Something went wrong. Try again.");
}
