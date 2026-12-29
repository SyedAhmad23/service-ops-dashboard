import { z } from "zod";
import { coordinatesSchema } from "./coordinates";

export const REQUEST_STATUSES = ["pending", "accepted", "completed", "cancelled"] as const;
export const REQUEST_SORT_FIELDS = [
  "id",
  "customer",
  "provider",
  "status",
  "createdAt",
  "updatedAt",
] as const;
export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 50;

export const requestStatusSchema = z.enum(REQUEST_STATUSES);
export const requestSortFieldSchema = z.enum(REQUEST_SORT_FIELDS);
export const requestIdSchema = z.string().regex(/^REQ-\d{4}$/, "Request ID must look like REQ-1001");

export const serviceRequestSchema = z.object({
  id: requestIdSchema,
  customer: z.string(),
  providerId: z.string().nullable(),
  providerName: z.string().nullable(),
  status: requestStatusSchema,
  pickup: coordinatesSchema,
  destination: coordinatesSchema,
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  version: z.number().int().positive(),
});

export const requestListQuerySchema = z.object({
  search: z.string().trim().max(100).default(""),
  status: requestStatusSchema.optional(),
  sort: requestSortFieldSchema.default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
});

export const requestExportQuerySchema = requestListQuerySchema.omit({ page: true, pageSize: true });

export const requestListResponseSchema = z.object({
  items: z.array(serviceRequestSchema),
  pagination: z.object({
    page: z.number().int().positive(),
    pageSize: z.number().int().positive(),
    totalItems: z.number().int().nonnegative(),
    totalPages: z.number().int().positive(),
  }),
  counts: z.record(requestStatusSchema, z.number().int().nonnegative()),
});

export type RequestStatus = z.infer<typeof requestStatusSchema>;
export type RequestSortField = z.infer<typeof requestSortFieldSchema>;
export type ServiceRequest = z.infer<typeof serviceRequestSchema>;
export type RequestListQuery = z.infer<typeof requestListQuerySchema>;
export type RequestListResponse = z.infer<typeof requestListResponseSchema>;
