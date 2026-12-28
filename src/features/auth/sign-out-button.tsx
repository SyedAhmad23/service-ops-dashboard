"use client";

import { useMutation } from "@tanstack/react-query";
import { LogOutIcon } from "lucide-react";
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
        <span role="alert" className="text-xs text-signal-offline">
          Couldn&apos;t sign out. Try again.
        </span>
      )}
      <Button
        variant="ghost"
        title="Sign out"
        disabled={isPending || isSuccess}
        onClick={() => mutate()}
        className="w-9 px-0 text-sidebar-muted outline-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
      >
        <LogOutIcon />
        <span className="sr-only">Sign out</span>
      </Button>
    </>
  );
}
