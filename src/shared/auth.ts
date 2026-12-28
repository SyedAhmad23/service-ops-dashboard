import { z } from "zod";

export const roleSchema = z.enum(["admin", "viewer"]);

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.email(),
  role: roleSchema,
});

export const loginBodySchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address")),
  password: z.string().min(1, "Enter your password").max(200),
});

export const sessionResponseSchema = z.object({
  user: userSchema,
  expiresAt: z.iso.datetime(),
});

export type Role = z.infer<typeof roleSchema>;
export type User = z.infer<typeof userSchema>;
export type LoginBody = z.infer<typeof loginBodySchema>;
export type SessionResponse = z.infer<typeof sessionResponseSchema>;
