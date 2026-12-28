import type { Metadata } from "next";
import { LiveOperations } from "@/features/live/live-operations";
import { requirePageSession } from "@/server/page-session";

export const metadata: Metadata = { title: "Live operations | Service Ops" };

export default async function LiveOperationsPage() {
  await requirePageSession();
  return <LiveOperations />;
}
