import type { Metadata } from "next";
import { Reports } from "@/features/reports/reports";
import { requirePageSession } from "@/server/page-session";

export const metadata: Metadata = { title: "Reports | Service Ops" };

export default async function ReportsPage() {
  await requirePageSession();
  return <Reports />;
}
