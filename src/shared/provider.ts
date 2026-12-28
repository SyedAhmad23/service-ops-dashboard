import { z } from "zod";
import { coordinatesSchema } from "./coordinates";

export const providerStatusSchema = z.enum(["available", "on_job"]);

export const providerSchema = z.object({
  id: z.string(),
  name: z.string(),
  status: providerStatusSchema,
  location: coordinatesSchema,
  lastLocationAt: z.iso.datetime(),
  version: z.number().int().positive(),
});

export const providerListResponseSchema = z.object({
  items: z.array(providerSchema),
});

export type ProviderStatus = z.infer<typeof providerStatusSchema>;
export type Provider = z.infer<typeof providerSchema>;
export type ProviderListResponse = z.infer<typeof providerListResponseSchema>;
