"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiRequestError } from "@/lib/api-client";
import { loginBodySchema } from "@/shared/auth";
import { signIn } from "./api";

type FormErrors = { email?: string; password?: string; form?: string };

type SignInFormProps = {
  returnTo: string;
  // A full page load, so nothing from an earlier session stays in memory.
  onSignedIn?: (returnTo: string) => void;
};

export function SignInForm({
  returnTo,
  onSignedIn = (path) => window.location.assign(path),
}: SignInFormProps) {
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

  return (
    // method="post" keeps the password out of the URL if the form is sent before the page is ready.
    <form method="post" noValidate onSubmit={handleSubmit} className="space-y-4">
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
        <p role="alert" className="rounded bg-danger-soft px-3 py-2 text-danger">
          {errors.form}
        </p>
      )}
      <Button type="submit" disabled={isSending} className="h-9 w-full">
        {isSending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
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

function Field({ id, label, error, ...inputProps }: FieldProps) {
  const errorId = `${id}-error`;
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block font-medium">
        {label}
      </label>
      <Input
        id={id}
        name={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...inputProps}
      />
      {error && (
        <p id={errorId} className="text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
