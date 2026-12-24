import { Calendar, Clock, MapPin, Phone, User } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { StatusBadge } from "@/components/shared/status-badge";
import { TurfPlaceholder } from "@/components/turf/turf-placeholder";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatDate,
  formatHoldRemaining,
  formatSlotRange,
  formatTaka,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Booking } from "@/types/booking";
import { SPORT_TYPE_LABELS } from "@/types/turf";

interface BookingCardProps {
  booking: Booking;
  viewer: "PLAYER" | "TURF_OWNER";
  highlight?: boolean;
  actions?: ReactNode;
}

export function BookingCard({
  booking,
  viewer,
  highlight = false,
  actions,
}: BookingCardProps) {
  const holdRemaining = formatHoldRemaining(booking.holdExpiresAt);
  const holdHint =
    booking.status === "PENDING_APPROVAL"
      ? holdRemaining && holdRemaining !== "Expired"
        ? `Owner approval pending · hold expires in ${holdRemaining}`
        : "Owner approval pending"
      : booking.status === "APPROVED" && booking.paymentStatus !== "PAID"
        ? holdRemaining && holdRemaining !== "Expired"
          ? `Pay within ${holdRemaining}`
          : "Approved · waiting for payment"
        : null;

  return (
    <Card
      className={cn(
        "rounded-2xl border bg-card shadow-[0_6px_24px_-16px_rgba(20,54,43,0.14)]",
        highlight ? "border-amber-300 bg-amber-50/40" : "border-border",
      )}
    >
      <CardContent className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3.5">
            <Link
              href={`/turfs/${booking.turf.slug}`}
              className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-border bg-muted sm:h-20 sm:w-28"
            >
              {booking.turf.images?.[0] ? (
                <Image
                  src={booking.turf.images[0].url}
                  alt={booking.turf.name}
                  fill
                  sizes="(max-width: 640px) 80px, 112px"
                  className="object-cover"
                />
              ) : (
                <TurfPlaceholder
                  name={booking.turf.name}
                  sportType={booking.turf.sportType}
                  compact
                />
              )}
            </Link>

            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/turfs/${booking.turf.slug}`}
                  className="font-serif text-lg font-semibold text-primary hover:underline"
                >
                  {booking.turf.name}
                </Link>
                <Badge
                  variant="secondary"
                  className="rounded-full bg-secondary text-[11px] font-semibold text-primary"
                >
                  {SPORT_TYPE_LABELS[booking.turf.sportType]}
                </Badge>
              </div>

              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="size-3.5 shrink-0 text-olive" />
                <span className="truncate">
                  {booking.turf.area} · {booking.turf.address}
                </span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <StatusBadge status={booking.status} />
            <StatusBadge status={booking.paymentStatus} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 rounded-xl border border-border/80 bg-cream/70 p-3 text-sm sm:grid-cols-3">
          <div className="flex items-center gap-2">
            <Calendar className="size-4 shrink-0 text-olive" />
            <span className="font-medium text-foreground">
              {formatDate(booking.bookingDate)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="size-4 shrink-0 text-olive" />
            <span className="font-medium text-foreground">
              {formatSlotRange(booking.startHour, booking.endHour)}
            </span>
          </div>
          <div className="sm:text-right">
            <span className="font-bold text-primary">
              {formatTaka(booking.totalPrice)}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {viewer === "TURF_OWNER" ? (
              <>
                <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                  <User className="size-3.5 text-olive" />
                  {booking.player.name}
                </span>
                {booking.player.phone ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="size-3.5" />
                    {booking.player.phone}
                  </span>
                ) : null}
              </>
            ) : (
              <span>Hosted by {booking.turf.owner.name}</span>
            )}
            {booking.teamName ? (
              <span>Team: {booking.teamName}</span>
            ) : null}
          </div>

          {holdHint ? (
            <span className="font-medium text-amber-800">{holdHint}</span>
          ) : null}
        </div>

        {booking.note ? (
          <p className="text-xs text-muted-foreground">
            Note: <span className="text-foreground">{booking.note}</span>
          </p>
        ) : null}

        {booking.cancelReason &&
        (booking.status === "REJECTED" || booking.status === "CANCELLED") ? (
          <p className="rounded-xl border border-border bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
            Reason: <span className="text-foreground">{booking.cancelReason}</span>
          </p>
        ) : null}

        {actions ? (
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border/70 pt-3">
            {actions}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

export function BookingCardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, index) => (
        <Card
          key={index}
          className="rounded-2xl border border-border bg-card shadow-none"
        >
          <CardContent className="space-y-3 p-5">
            <div className="flex items-center justify-between">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-5 w-28 rounded-full" />
            </div>
            <Skeleton className="h-11 w-full rounded-xl" />
            <Skeleton className="h-4 w-40" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
