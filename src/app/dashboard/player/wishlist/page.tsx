"use client";

import { Compass, Heart, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState, type MouseEvent } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { TurfCard, TurfCardGridSkeleton } from "@/components/turf/turf-card";
import { Button, buttonVariants } from "@/components/ui/button";
import { useToggleWishlist, useWishlist } from "@/hooks/use-wishlist";
import { cn } from "@/lib/utils";

export default function PlayerWishlistPage() {
  const [page, setPage] = useState(1);
  const { data, isPending, isError, error, refetch, isFetching } = useWishlist({
    page,
    limit: 9,
  });
  const toggleMutation = useToggleWishlist();

  const turfs = data?.data ?? [];
  const meta = data?.meta;

  const handleRemove = (
    e: MouseEvent<HTMLButtonElement>,
    turfId: string,
  ) => {
    e.preventDefault();
    e.stopPropagation();
    toggleMutation.mutate({ turfId, wishlisted: true });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Saved Venues"
        title="Wishlist"
        description="Quickly revisit your favorite approved turfs and book available hourly slots."
        action={
          <Link
            href="/turfs"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "gap-1.5",
            )}
          >
            <Compass className="size-4" />
            Browse turfs
          </Link>
        }
      />

      {isPending ? (
        <TurfCardGridSkeleton count={3} />
      ) : isError ? (
        <ErrorState
          title="Could not load wishlist"
          message={
            error instanceof Error ? error.message : "Failed to fetch wishlist."
          }
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      ) : turfs.length === 0 ? (
        <EmptyState
          icon={<Heart className="size-5" />}
          title="Your wishlist is empty"
          description="Tap the heart icon on any turf card or detail page to save venues for later."
          action={
            <Link
              href="/turfs"
              className={cn(buttonVariants({ size: "sm" }), "gap-1.5")}
            >
              <Compass className="size-4" />
              Explore turfs
            </Link>
          }
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {turfs.map((turf) => (
              <TurfCard
                key={turf.id}
                turf={turf}
                footerAction={
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    disabled={toggleMutation.isPending}
                    onClick={(e) => handleRemove(e, turf.id)}
                    className="gap-1 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="size-3" />
                    Remove
                  </Button>
                }
              />
            ))}
          </div>

          {meta ? (
            <PaginationControls meta={meta} onPageChange={setPage} />
          ) : null}
        </div>
      )}
    </div>
  );
}
