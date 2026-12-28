import type { Metadata } from "next";
import { redirect } from "next/navigation";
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
    <main className="mx-auto w-full max-w-sm px-4 pt-[12vh] pb-10">
      <h1 className="text-lg font-semibold">Sign in to Service Ops</h1>
      {reason === "expired" && (
        <p role="status" className="mt-3 rounded bg-accent-soft px-3 py-2">
          Your session ended. Sign in again to go back to where you were.
        </p>
      )}
      <div className="mt-5 rounded border border-line bg-surface p-5">
        <SignInForm returnTo={returnTo} />
      </div>
      <section aria-labelledby="test-accounts" className="mt-6">
        <h2 id="test-accounts" className="font-medium">
          Test accounts
        </h2>
        <dl className="mt-2 divide-y divide-line border-y border-line">
          {TEST_ACCOUNTS.map(({ user, password }) => (
            <div key={user.id} className="py-2">
              <dt>{user.role === "admin" ? "Operations Admin" : "Read-only Viewer"}</dt>
              <dd className="flex flex-wrap gap-x-4 text-ink-muted">
                <span>{user.email}</span>
                <span>
                  Password: <span className="text-ink">{password}</span>
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  );
}
