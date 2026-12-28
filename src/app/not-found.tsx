import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found | Service Ops" };

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-sm space-y-3 px-4 pt-[16vh]">
      <h1 className="text-2xl font-semibold tracking-tight">Page not found</h1>
      <p className="text-muted-foreground">There is nothing at this address.</p>
      <Link href="/" className="inline-block py-0.5 font-medium text-primary hover:underline">
        Go to the dashboard
      </Link>
    </main>
  );
}
