import { Clock, MapPin, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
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
  const isPopular =
    turf.avgRating !== null && turf.avgRating >= 4.5 && turf.reviewCount >= 1;

  return (
    <div className="group relative h-full rounded-[18px]">
      <Link
        href={`/turfs/${turf.slug}`}
        aria-label={`View ${turf.name}`}
        className="absolute inset-0 z-10 rounded-[18px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <Card className="flex h-full flex-col gap-0 overflow-hidden rounded-[18px] border border-border bg-card py-0 shadow-[0_6px_24px_-14px_rgba(20,54,43,0.18)] transition-all duration-200 group-hover:-translate-y-1 group-hover:border-primary/35 group-hover:shadow-[0_14px_30px_-14px_rgba(20,54,43,0.22)]">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
          {coverImage ? (
            <Image
              src={coverImage.url}
              alt={turf.name}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <TurfPlaceholder name={turf.name} sportType={turf.sportType} />
          )}

          {/* Top-left sport / popular pill */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            {isPopular ? (
              <Badge className="rounded-full border-0 bg-lime px-2.5 py-0.5 text-[11px] font-semibold text-lime-foreground">
                Popular
              </Badge>
            ) : (
              <Badge className="rounded-full border-0 bg-lime px-2.5 py-0.5 text-[11px] font-semibold text-lime-foreground">
                {SPORT_TYPE_LABELS[turf.sportType]}
              </Badge>
            )}
          </div>
        </div>

        <CardHeader className="space-y-1.5 px-5 pt-4 pb-2">
          <h3 className="line-clamp-1 font-serif text-lg font-semibold tracking-tight text-foreground group-hover:text-primary">
            {turf.name}
          </h3>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="size-3.5 shrink-0 text-olive" />
            <span className="truncate">
              {turf.area} · {turf.address}
            </span>
          </p>
        </CardHeader>

        <CardContent className="flex-1 px-5 pb-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Clock className="size-3.5 shrink-0 text-muted-foreground" />
            <span>{formatHourRange(turf.openingHour, turf.closingHour)}</span>
          </div>
        </CardContent>

        <CardFooter className="flex items-center justify-between border-t border-border/80 bg-cream/70 px-5 py-3">
          <span className="text-xs font-medium text-muted-foreground">
            {SPORT_TYPE_LABELS[turf.sportType]} turf
          </span>
          {footerAction ? (
            <div className="relative z-20">{footerAction}</div>
          ) : (
            <div className="text-right">
              <span className="text-base font-bold text-primary">
                {formatTaka(turf.pricePerHour)}
              </span>
              <span className="text-xs text-muted-foreground"> / hour</span>
            </div>
          )}
        </CardFooter>
      </Card>

      {/* Sibling rating pill + player heart positioned above overlay link */}
      <div className="pointer-events-none absolute top-3 right-3 z-20 flex items-center gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-card/95 px-2.5 py-0.5 text-xs font-semibold text-foreground backdrop-blur-xs">
          <Star
            className={
              turf.avgRating !== null
                ? "size-3 fill-amber-400 text-amber-500"
                : "size-3 text-muted-foreground"
            }
          />
          {turf.avgRating !== null ? (
            <span>
              {turf.avgRating.toFixed(1)}
              <span className="ml-0.5 font-normal text-muted-foreground">
                ({turf.reviewCount})
              </span>
            </span>
          ) : (
            <span className="text-muted-foreground">New</span>
          )}
        </span>

        <WishlistHeartButton
          turfId={turf.id}
          turfName={turf.name}
          variant="card"
          className="pointer-events-auto"
        />
      </div>
    </div>
  );
}

export function TurfCardSkeleton() {
  return (
    <Card className="overflow-hidden rounded-[18px] border border-border py-0 shadow-none">
      <Skeleton className="aspect-[16/10] w-full rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-1/2" />
        <div className="flex items-center justify-between border-t border-border pt-3">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-5 w-24" />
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
