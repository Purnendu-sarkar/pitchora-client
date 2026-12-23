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
      className="flex w-full max-w-xl flex-col gap-2.5 sm:flex-row"
    >
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-surface-deep-foreground/60" />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by turf name, Mirpur, Uttara, Dhanmondi..."
          aria-label="Search turfs"
          className="h-11 border-white/20 bg-white/10 pl-10 text-surface-deep-foreground placeholder:text-surface-deep-foreground/60 focus-visible:border-lime focus-visible:ring-lime/30"
        />
      </div>
      <Button
        type="submit"
        size="lg"
        className="h-11 px-6 font-semibold"
      >
        Search turfs
      </Button>
    </form>
  );
}
