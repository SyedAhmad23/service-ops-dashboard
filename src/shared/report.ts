import { z } from "zod";
import { serviceRequestSchema } from "./service-request";

const countSchema = z.number().int().nonnegative();
// Null when there is nothing to take an average of.
const averageMinutesSchema = z.number().nonnegative().nullable();

export const reportResponseSchema = z.object({
  summary: z.object({
    pending: countSchema,
    completed: countSchema,
    cancelled: countSchema,
    averageWaitMinutes: averageMinutesSchema,
    averageCompletionMinutes: averageMinutesSchema,
  }),
  longestWaiting: z.array(
    serviceRequestSchema.pick({ id: true, customer: true, createdAt: true }),
  ),
  // Requests by when they were created. "Finished" is Completed and Cancelled together.
  periods: z.array(
    z.object({
      start: z.iso.datetime(),
      pending: countSchema,
      accepted: countSchema,
      finished: countSchema,
    }),
  ),
  providers: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      accepted: countSchema,
      completed: countSchema,
      averageCompletionMinutes: averageMinutesSchema,
    }),
  ),
});

export type ReportResponse = z.infer<typeof reportResponseSchema>;
export type ReportPeriod = ReportResponse["periods"][number];
