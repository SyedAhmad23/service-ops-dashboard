import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Brand } from "@/components/brand";
import { CityMap } from "@/features/auth/city-map";
import { safeReturnPath } from "@/features/auth/return-path";
import { SignInForm } from "@/features/auth/sign-in-form";
import { getPageSession } from "@/server/page-session";
import { TEST_ACCOUNTS } from "@/server/test-accounts";

export const metadata: Metadata = { title: "Sign in | Service Ops" };

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const { next, reason } = await searchParams;
  const returnTo = safeReturnPath(typeof next === "string" ? next : undefined);
  if (await getPageSession()) redirect(returnTo);

  return (
    <main className="min-h-dvh lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(30rem,1fr)]">
      <div className="relative overflow-hidden bg-sidebar px-4 py-4 sm:px-8 lg:p-10">
        <CityMap />
        <div className="relative">
          <Brand />
        </div>
      </div>
      <div className="mx-auto flex w-full max-w-md flex-col justify-center px-4 py-10 sm:px-8">
        <h1 className="text-2xl font-semibold tracking-tight">Sign in to Service Ops</h1>
        {reason === "expired" && (
          <p role="status" className="mt-4 rounded-md bg-accent px-3 py-2 text-accent-foreground">
            Your session ended. Sign in again to go back to where you were.
          </p>
        )}
        <div className="mt-6">
          <SignInForm returnTo={returnTo} testAccounts={TEST_ACCOUNTS} />
        </div>
      </div>
    </main>
  );
}
