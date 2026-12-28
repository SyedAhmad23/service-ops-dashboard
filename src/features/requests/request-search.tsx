import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { changeListQuery } from "./list-query";

const DEBOUNCE_MS = 300;

export function RequestSearch({ search }: { search: string }) {
  const [draft, setDraft] = useState(search);
  const [lastSent, setLastSent] = useState(search);
  const [lastSeen, setLastSeen] = useState(search);

  // The URL changed. If this box did not cause it (Back, Clear filters), show the new value.
  if (search !== lastSeen) {
    setLastSeen(search);
    if (search !== lastSent) {
      setLastSent(search);
      setDraft(search);
    }
  }

  useEffect(() => {
    const next = draft.trim();
    if (next === lastSent) return;
    const timer = setTimeout(() => {
      setLastSent(next);
      changeListQuery({ search: next }, "replace");
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [draft, lastSent]);

  return (
    <div className="w-full sm:w-80">
      <label htmlFor="request-search" className="sr-only">
        Search by request ID, customer or provider
      </label>
      <Input
        id="request-search"
        type="search"
        placeholder="Search ID, customer or provider"
        maxLength={100}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
      />
    </div>
  );
}
