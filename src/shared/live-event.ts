import { z } from "zod";
import { providerSchema } from "./provider";
import { serviceRequestSchema } from "./service-request";

const eventFields = {
  eventId: z.string(),
  entityId: z.string(),
  version: z.number().int().positive(),
  timestamp: z.iso.datetime(),
};

// `changes` holds every field that can change, not only the ones that just did. Skipping an older
// event is then always safe, because the newer one carries everything.
export const liveEventSchema = z.discriminatedUnion("type", [
  z.object({
    ...eventFields,
    type: z.literal("request.updated"),
    changes: serviceRequestSchema.pick({
      status: true,
      providerId: true,
      providerName: true,
      updatedAt: true,
    }),
  }),
  z.object({
    ...eventFields,
    type: z.literal("provider.updated"),
    changes: providerSchema.pick({ status: true, location: true, lastLocationAt: true }),
  }),
]);

export type LiveEvent = z.infer<typeof liveEventSchema>;
