import type { User } from "@/shared/auth";

// Public demo logins for this assessment, shown on the sign-in page. They protect nothing real.
export const TEST_ACCOUNTS: { user: User; password: string }[] = [
  {
    user: { id: "USR-1", name: "Rana Ops", email: "admin@example.com", role: "admin" },
    password: "admin-demo",
  },
  {
    user: { id: "USR-2", name: "Victor View", email: "viewer@example.com", role: "viewer" },
    password: "viewer-demo",
  },
];
