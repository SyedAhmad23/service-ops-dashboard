"use client";

import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiRequestError } from "@/lib/api-client";
import { loginBodySchema, type User } from "@/shared/auth";
import { signIn } from "./api";

type FormErrors = { email?: string; password?: string; form?: string };

type TestAccount = { user: User; password: string };

type SignInFormProps = {
  returnTo: string;
  testAccounts: TestAccount[];
  // A full page load, so nothing from an earlier session stays in memory.
  onSignedIn?: (returnTo: string) => void;
};

export function SignInForm({
  returnTo,
  testAccounts,
  onSignedIn = (path) => window.location.assign(path),
}: SignInFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSending, setIsSending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const input = loginBodySchema.safeParse(Object.fromEntries(new FormData(form)));

    if (!input.success) {
      const messageFor = (field: string) =>
        input.error.issues.find((issue) => issue.path[0] === field)?.message;
      const fieldErrors = { email: messageFor("email"), password: messageFor("password") };
      setErrors(fieldErrors);
      form.querySelector<HTMLInputElement>(fieldErrors.email ? "#email" : "#password")?.focus();
      return;
    }

    setErrors({});
    setIsSending(true);
    try {
      await signIn(input.data);
      onSignedIn(returnTo);
    } catch (error) {
      setErrors({
        form:
          error instanceof ApiRequestError
            ? error.message
            : "Couldn't reach the server. Check your connection and try again.",
      });
      setIsSending(false);
    }
  }

  function fillIn({ user, password }: TestAccount) {
    const form = formRef.current;
    if (!form) return;
    setErrors({});
    const values: Record<string, string> = { email: user.email, password };
    for (const input of form.querySelectorAll("input")) input.value = values[input.name] ?? "";
    form.querySelector<HTMLButtonElement>("button[type=submit]")?.focus();
  }

  return (
    <>
      {/* method="post" keeps the password out of the URL if the form is sent before the page is ready. */}
      <form ref={formRef} method="post" noValidate onSubmit={handleSubmit} className="space-y-4">
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="username"
          error={errors.email}
          autoFocus
        />
        <Field
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          error={errors.password}
        />
        {errors.form && (
          <p role="alert" className="rounded-md bg-destructive-soft px-3 py-2 text-destructive">
            {errors.form}
          </p>
        )}
        <Button type="submit" disabled={isSending} className="h-10 w-full">
          {isSending ? "Signing in…" : "Sign in"}
        </Button>
      </form>
      <section aria-labelledby="test-accounts" className="mt-8">
        <h2 id="test-accounts" className="font-semibold">
          Test accounts
        </h2>
        <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-card">
          {testAccounts.map((account) => (
            <li key={account.user.id} className="flex items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="font-medium">
                  {account.user.role === "admin" ? "Operations Admin" : "Read-only Viewer"}
                </p>
                <p className="text-muted-foreground">{account.user.email}</p>
                <p className="text-muted-foreground">Password: {account.password}</p>
              </div>
              <Button
                variant="outline"
                aria-label={`Fill in ${account.user.name}`}
                onClick={() => fillIn(account)}
              >
                Fill in
              </Button>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

type FieldProps = {
  id: "email" | "password";
  label: string;
  type: string;
  autoComplete: string;
  error?: string;
  autoFocus?: boolean;
};

function Field({ id, label, type, error, ...inputProps }: FieldProps) {
  const [isRevealed, setIsRevealed] = useState(false);
  const errorId = `${id}-error`;
  const isPassword = type === "password";
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block font-medium">
        {label}
      </label>
      <div className="relative">
        <Input
          id={id}
          name={id}
          type={isRevealed ? "text" : type}
          className={isPassword ? "pr-11" : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          {...inputProps}
        />
        {isPassword && (
          <Button
            variant="ghost"
            aria-label={isRevealed ? "Hide password" : "Show password"}
            onClick={() => setIsRevealed(!isRevealed)}
            className="absolute inset-y-0 right-0 w-10 px-0 text-muted-foreground hover:bg-transparent hover:text-foreground focus-visible:-outline-offset-4"
          >
            {isRevealed ? <EyeOffIcon /> : <EyeIcon />}
          </Button>
        )}
      </div>
      {error && (
        <p id={errorId} className="text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
