import type { ReactNode } from "react";
import { Clock, MapPin, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { TurfPlaceholder } from "@/components/turf/turf-placeholder";
import { WishlistHeartButton } from "@/components/wishlist/wishlist-heart-button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatHourRange, formatTaka } from "@/lib/format";
import { SPORT_TYPE_LABELS, type Turf } from "@/types/turf";

export function TurfCard({
  turf,
  footerAction,
}: {
  turf: Turf;
  footerAction?: ReactNode;
}) {
  const coverImage = turf.images[0];

  return (
    <Link
      href={`/turfs/${turf.slug}`}
      className="group block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Card className="flex h-full flex-col gap-0 overflow-hidden border border-border py-0 shadow-none transition-colors group-hover:border-primary/50">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
          {coverImage ? (
            <Image
              src={coverImage.url}
              alt={turf.name}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <TurfPlaceholder name={turf.name} sportType={turf.sportType} />
          )}

          <Badge className="absolute top-3 left-3 bg-surface-deep/90 text-surface-deep-foreground border border-white/15">
            {SPORT_TYPE_LABELS[turf.sportType]}
          </Badge>

          <WishlistHeartButton
            turfId={turf.id}
            turfName={turf.name}
            variant="card"
            className="absolute top-3 right-3 z-10"
          />
        </div>

        <CardHeader className="space-y-1.5 px-4 pt-4 pb-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-1 text-base font-semibold text-foreground group-hover:text-primary">
              {turf.name}
            </h3>
          </div>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="size-3.5 shrink-0 text-primary" />
            <span className="truncate">
              {turf.area} · {turf.address}
            </span>
          </p>
        </CardHeader>

        <CardContent className="flex-1 space-y-2 px-4 pb-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Star
              className={
                turf.avgRating !== null
                  ? "size-3.5 fill-amber-400 text-amber-500"
                  : "size-3.5 text-muted-foreground"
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
          </div>

          <div className="flex items-center gap-1.5">
            <Clock className="size-3.5 shrink-0" />
            <span>{formatHourRange(turf.openingHour, turf.closingHour)}</span>
          </div>
        </CardContent>

        <CardFooter className="flex items-center justify-between border-t border-border bg-muted/40 px-4 py-3">
          <div>
            <span className="text-base font-bold text-foreground">
              {formatTaka(turf.pricePerHour)}
            </span>
            <span className="text-xs text-muted-foreground">/hour</span>
          </div>
          {footerAction ?? (
            <span className="text-xs font-semibold text-primary group-hover:underline">
              View details
            </span>
          )}
        </CardFooter>
      </Card>
    </Link>
  );
}

export function TurfCardSkeleton() {
  return (
    <Card className="overflow-hidden border border-border py-0 shadow-none">
      <Skeleton className="aspect-[16/10] w-full rounded-none" />
      <div className="space-y-3 p-4">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-1/2" />
        <div className="flex items-center justify-between border-t border-border pt-3">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-4 w-16" />
        </div>
      </div>
    </Card>
  );
}

export function TurfCardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <TurfCardSkeleton key={index} />
      ))}
    </div>
  );
}
