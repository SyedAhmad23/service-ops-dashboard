"use client";

import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { signOut } from "./api";

export function SignOutButton() {
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: signOut,
    // A full page load drops every piece of cached data.
    onSuccess: () => window.location.replace("/sign-in"),
  });

  return (
    <>
      {isError && (
        <span role="alert" className="text-danger">
          Couldn&apos;t sign out. Try again.
        </span>
      )}
      <Button variant="ghost" disabled={isPending || isSuccess} onClick={() => mutate()}>
        Sign out
      </Button>
    </>
  );
}
