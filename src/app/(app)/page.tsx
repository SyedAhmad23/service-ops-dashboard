import type { Metadata } from "next";
import { RequestDashboard } from "@/features/requests/request-dashboard";
import { requirePageSession } from "@/server/page-session";

export const metadata: Metadata = { title: "Dashboard | Service Ops" };

export default async function DashboardPage() {
  await requirePageSession();
  return <RequestDashboard />;
}
