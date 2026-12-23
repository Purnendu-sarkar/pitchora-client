"use client";

import { Compass } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { TurfCard, TurfCardGridSkeleton } from "@/components/turf/turf-card";
import { buttonVariants } from "@/components/ui/button";
import { useTurfs } from "@/hooks/use-turfs";
import { cn } from "@/lib/utils";

export function FeaturedTurfs() {
  const { data, isPending, isError, error, refetch, isFetching } = useTurfs({
    limit: 3,
    sort: "newest",
  });

  if (isPending) {
    return <TurfCardGridSkeleton count={3} />;
  }

  if (isError) {
    return (
      <ErrorState
        title="Could not load featured turfs"
        message={
          error instanceof Error ? error.message : "Failed to load turfs."
        }
        onRetry={() => void refetch()}
        isRetrying={isFetching}
      />
    );
  }

  const turfs = data?.data ?? [];
  if (turfs.length === 0) {
    return (
      <EmptyState
        icon={<Compass className="size-5" />}
        title="No approved turfs yet"
        description="Approved pitches will appear here as soon as owners list them."
        action={
          <Link
            href="/register"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            List your turf
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {turfs.map((turf) => (
        <TurfCard key={turf.id} turf={turf} />
      ))}
    </div>
  );
}
