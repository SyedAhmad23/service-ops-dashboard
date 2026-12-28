import type { Metadata } from "next";
import { connection } from "next/server";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Service Ops",
  description: "Monitor service requests and provider locations.",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  // The CSP nonce is new on every request, so no page can be prerendered.
  await connection();

  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
