"use client";

import {
  ArrowLeft,
  Check,
  ChevronRight,
  Clock,
  MapPin,
  Star,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { TurfReviewsSection } from "@/components/review/turf-reviews-section";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { TurfBookingPanel } from "@/components/turf/turf-booking-panel";
import { TurfPlaceholder } from "@/components/turf/turf-placeholder";
import { WishlistHeartButton } from "@/components/wishlist/wishlist-heart-button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useTurf } from "@/hooks/use-turfs";
import { ApiError } from "@/lib/api-client";
import { formatHourRange } from "@/lib/format";
import { cn } from "@/lib/utils";
import { SPORT_TYPE_LABELS } from "@/types/turf";

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function TurfDetailView({ slug }: { slug: string }) {
  const { data: turf, isPending, isError, error, refetch, isFetching } =
    useTurf(slug);
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (isPending) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-5 w-44" />
        <Skeleton className="aspect-[16/7] w-full rounded-2xl" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-28 w-full rounded-2xl" />
          </div>
          <Skeleton className="h-80 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (isError) {
    if (error instanceof ApiError && error.status === 404) {
      return (
        <EmptyState
          title="This turf is not available"
          description="It may have been removed or is still awaiting approval."
          action={
            <Link
              href="/turfs"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "rounded-xl",
              )}
            >
              Back to all turfs
            </Link>
          }
        />
      );
    }

    return (
      <ErrorState
        title="Could not load turf details"
        message={
          error instanceof Error ? error.message : "Failed to load turf."
        }
        onRetry={() => void refetch()}
        isRetrying={isFetching}
      />
    );
  }

  if (!turf) {
    return null;
  }

  const activeImage = turf.images[selectedIndex] ?? turf.images[0];
  const sideImages = turf.images.slice(1, 3);

  return (
    <div className="space-y-8">
      {/* Top back link + breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Link
            href="/turfs"
            className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="size-3.5" />
            Back to venues
          </Link>
          <ChevronRight className="size-3.5 opacity-60" />
          <span>{turf.area}</span>
          <ChevronRight className="size-3.5 opacity-60" />
          <span className="truncate font-medium text-foreground">
            {turf.name}
          </span>
        </div>

        <WishlistHeartButton
          turfId={turf.id}
          turfName={turf.name}
          variant="detail"
        />
      </div>

      {/* Asymmetric Photo Gallery (1 large left + 2 stacked right when >=3 images) */}
      <div className="space-y-3">
        {turf.images.length >= 3 ? (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-border bg-muted md:col-span-2 md:aspect-auto md:min-h-[360px]">
              <Image
                src={activeImage!.url}
                alt={turf.name}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 66vw"
                className="object-cover"
              />
            </div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-1">
              {sideImages.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSelectedIndex(idx + 1)}
                  className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-border bg-muted text-left transition-opacity hover:opacity-90"
                >
                  <Image
                    src={img.url}
                    alt={`${turf.name} view ${idx + 2}`}
                    fill
                    sizes="(max-width: 768px) 50vw, 33vw"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="relative aspect-[16/9] max-h-[430px] w-full overflow-hidden rounded-2xl border border-border bg-muted">
            {activeImage ? (
              <Image
                src={activeImage.url}
                alt={turf.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 80vw"
                className="object-cover"
              />
            ) : (
              <TurfPlaceholder name={turf.name} sportType={turf.sportType} />
            )}
          </div>
        )}

        {turf.images.length > 1 ? (
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {turf.images.map((img, index) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setSelectedIndex(index)}
                className={cn(
                  "relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border transition-all",
                  index === selectedIndex
                    ? "border-primary ring-2 ring-primary/30"
                    : "border-border opacity-75 hover:opacity-100",
                )}
              >
                <Image
                  src={img.url}
                  alt={`${turf.name} thumbnail ${index + 1}`}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {/* Details + Sticky Booking Card */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge className="rounded-full border-0 bg-lime px-3 py-0.5 text-xs font-semibold text-lime-foreground">
                {SPORT_TYPE_LABELS[turf.sportType]}
              </Badge>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-0.5 text-xs font-medium">
                <Star
                  className={
                    turf.avgRating !== null
                      ? "size-3.5 fill-amber-400 text-amber-500"
                      : "size-3.5 text-muted-foreground"
                  }
                />
                {turf.avgRating !== null ? (
                  <span className="font-semibold text-foreground">
                    {turf.avgRating.toFixed(1)}{" "}
                    <span className="font-normal text-muted-foreground">
                      ({turf.reviewCount}{" "}
                      {turf.reviewCount === 1 ? "review" : "reviews"})
                    </span>
                  </span>
                ) : (
                  <span className="text-muted-foreground">No reviews yet</span>
                )}
              </span>
            </div>

            <h1 className="font-serif text-3xl font-semibold tracking-tight text-primary sm:text-4xl">
              {turf.name}
            </h1>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4 text-olive" />
                {turf.address}, {turf.area}, {turf.city}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-4 text-olive" />
                {formatHourRange(turf.openingHour, turf.closingHour)}
              </span>
            </div>
          </div>

          <Separator />

          <Card className="rounded-2xl border border-border bg-card shadow-none">
            <CardContent className="space-y-3 p-6">
              <h2 className="font-serif text-xl font-semibold text-primary">
                About this venue
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                {turf.description}
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border border-border bg-card shadow-none">
            <CardContent className="space-y-3 p-6">
              <h2 className="font-serif text-xl font-semibold text-primary">
                Amenities &amp; facilities
              </h2>
              {turf.amenities.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {turf.amenities.map((amenity) => (
                    <Badge
                      key={amenity}
                      variant="secondary"
                      className="gap-1.5 rounded-full bg-secondary px-3.5 py-1 text-xs font-medium text-primary"
                    >
                      <Check className="size-3.5 text-olive" />
                      {amenity}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No amenities listed.
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-2xl border border-border bg-cream/70 shadow-none">
            <CardContent className="flex items-center gap-3.5 p-5">
              <Avatar>
                {turf.owner.avatarUrl ? (
                  <AvatarImage
                    src={turf.owner.avatarUrl}
                    alt={turf.owner.name}
                  />
                ) : null}
                <AvatarFallback className="bg-primary font-semibold text-lime">
                  {getInitials(turf.owner.name)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Hosted by
                </p>
                <p className="text-sm font-semibold text-foreground">
                  {turf.owner.name}
                </p>
              </div>
            </CardContent>
          </Card>

          <Separator />

          <TurfReviewsSection turfSlug={turf.slug} />
        </div>

        <div className="lg:col-span-1">
          <TurfBookingPanel turf={turf} />
        </div>
      </div>
    </div>
  );
}
