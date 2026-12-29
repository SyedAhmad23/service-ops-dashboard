import { z } from "zod";

export const WAITING_GROUPS = ["under2h", "from2hTo6h", "from6hTo12h", "over12h"] as const;
export const waitingGroupSchema = z.enum(WAITING_GROUPS);

const countSchema = z.number().int().nonnegative();

export const reportResponseSchema = z.object({
  pendingByWait: z.record(waitingGroupSchema, countSchema),
  providers: z.array(
    z.object({ id: z.string(), name: z.string(), accepted: countSchema, completed: countSchema }),
  ),
});

export type WaitingGroup = z.infer<typeof waitingGroupSchema>;
export type ReportResponse = z.infer<typeof reportResponseSchema>;
