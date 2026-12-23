"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function HeroSearchForm() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    const target = trimmed
      ? `/turfs?search=${encodeURIComponent(trimmed)}`
      : "/turfs";
    router.push(target);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full max-w-xl flex-col gap-2.5 rounded-2xl border border-border bg-card p-2 shadow-sm sm:flex-row"
    >
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search turf name or area (Mirpur, Uttara, Dhanmondi...)"
          aria-label="Search turfs"
          className="h-10 border-0 bg-transparent pl-10 text-foreground shadow-none placeholder:text-muted-foreground focus-visible:ring-0"
        />
      </div>
      <Button
        type="submit"
        size="lg"
        className="h-10 rounded-xl bg-primary px-5 font-semibold text-primary-foreground hover:bg-primary/90"
      >
        Search
      </Button>
    </form>
  );
}
