import type { Metadata } from "next";
import { RequestDetails } from "@/features/requests/request-details";
import { requirePageSession } from "@/server/page-session";

type Props = PageProps<"/requests/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `${(await params).id} | Service Ops` };
}

export default async function RequestPage({ params }: Props) {
  const { user } = await requirePageSession();
  const { id } = await params;
  return <RequestDetails id={id} role={user.role} />;
}
