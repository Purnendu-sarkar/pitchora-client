"use client";

import {
  ArrowLeft,
  CalendarClock,
  Check,
  Clock,
  MapPin,
  Star,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { TurfPlaceholder } from "@/components/turf/turf-placeholder";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { useTurf } from "@/hooks/use-turfs";
import { ApiError } from "@/lib/api-client";
import { formatHourRange, formatTaka } from "@/lib/format";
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
  const { user, isLoading: authLoading } = useAuth();
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (isPending) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-5 w-32" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <Skeleton className="aspect-[16/9] w-full rounded-xl" />
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-24 w-full" />
          </div>
          <Skeleton className="h-64 w-full rounded-xl" />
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
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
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

  return (
    <div className="space-y-6">
      <Link
        href="/turfs"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to turfs
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left: gallery + details */}
        <div className="space-y-6 lg:col-span-2">
          <div className="space-y-3">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-border bg-muted">
              {activeImage ? (
                <Image
                  src={activeImage.url}
                  alt={turf.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="object-cover"
                />
              ) : (
                <TurfPlaceholder name={turf.name} sportType={turf.sportType} />
              )}
            </div>

            {turf.images.length > 1 ? (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {turf.images.map((img, index) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setSelectedIndex(index)}
                    className={cn(
                      "relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border transition-all",
                      index === selectedIndex
                        ? "border-primary ring-2 ring-primary/30"
                        : "border-border opacity-75 hover:opacity-100",
                    )}
                  >
                    <Image
                      src={img.url}
                      alt={`${turf.name} view ${index + 1}`}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge className="bg-primary/10 text-primary border border-primary/20">
                {SPORT_TYPE_LABELS[turf.sportType]}
              </Badge>
              <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                <Star
                  className={
                    turf.avgRating !== null
                      ? "size-4 fill-amber-400 text-amber-500"
                      : "size-4 text-muted-foreground"
                  }
                />
                {turf.avgRating !== null ? (
                  <span className="font-medium text-foreground">
                    {turf.avgRating.toFixed(1)}{" "}
                    <span className="font-normal text-muted-foreground">
                      ({turf.reviewCount}{" "}
                      {turf.reviewCount === 1 ? "review" : "reviews"})
                    </span>
                  </span>
                ) : (
                  <span>No reviews yet</span>
                )}
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {turf.name}
            </h1>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4 text-primary" />
                {turf.address}, {turf.area}, {turf.city}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-4 text-primary" />
                {formatHourRange(turf.openingHour, turf.closingHour)}
              </span>
            </div>
          </div>

          <Separator />

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-foreground">
              About this turf
            </h2>
            <p className="leading-relaxed text-muted-foreground">
              {turf.description}
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-foreground">Amenities</h2>
            {turf.amenities.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {turf.amenities.map((amenity) => (
                  <Badge
                    key={amenity}
                    variant="secondary"
                    className="gap-1.5 px-3 py-1 text-xs font-medium"
                  >
                    <Check className="size-3.5 text-primary" />
                    {amenity}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No amenities listed.
              </p>
            )}
          </section>

          <Card className="border border-border shadow-none">
            <CardContent className="flex items-center gap-3.5 py-4">
              <Avatar>
                {turf.owner.avatarUrl ? (
                  <AvatarImage
                    src={turf.owner.avatarUrl}
                    alt={turf.owner.name}
                  />
                ) : null}
                <AvatarFallback className="bg-primary/10 font-semibold text-primary">
                  {getInitials(turf.owner.name)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Hosted by
                </p>
                <p className="text-sm font-semibold text-foreground">
                  {turf.owner.name}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: sticky booking placeholder */}
        <div className="lg:col-span-1">
          <Card className="sticky top-6 border border-border shadow-none">
            <CardHeader>
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <span className="text-2xl font-bold text-foreground">
                    {formatTaka(turf.pricePerHour)}
                  </span>
                  <span className="text-sm text-muted-foreground"> / hour</span>
                </div>
              </div>
              <CardDescription className="flex items-center gap-1.5">
                <Clock className="size-3.5" />
                Open {formatHourRange(turf.openingHour, turf.closingHour)}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <Separator />

              {authLoading ? (
                <Skeleton className="h-10 w-full" />
              ) : user ? (
                <div className="rounded-lg border border-dashed border-border bg-muted/40 p-4 space-y-1.5 text-sm">
                  <div className="flex items-center gap-2 font-medium text-foreground">
                    <CalendarClock className="size-4 text-primary" />
                    Slot booking opens in the next step
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Hourly slot selection and booking requests will appear here
                    once Step 7 lands.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-muted-foreground">
                    Sign in with your Pitchora account to request hourly slots
                    when booking opens.
                  </p>
                  <Link
                    href={`/login?next=${encodeURIComponent(`/turfs/${turf.slug}`)}`}
                    className={cn(
                      buttonVariants({ size: "lg" }),
                      "h-10 w-full font-semibold",
                    )}
                  >
                    Log in to book
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
