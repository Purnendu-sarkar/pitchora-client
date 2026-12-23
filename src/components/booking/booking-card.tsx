import { Calendar, Clock, MapPin, Phone, User } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { StatusBadge } from "@/components/shared/status-badge";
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
        "border shadow-none",
        highlight ? "border-amber-300 bg-amber-50/30" : "border-border",
      )}
    >
      <CardContent className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/turfs/${booking.turf.slug}`}
                className="text-base font-semibold text-foreground hover:text-primary hover:underline"
              >
                {booking.turf.name}
              </Link>
              <Badge variant="secondary" className="text-[11px]">
                {SPORT_TYPE_LABELS[booking.turf.sportType]}
              </Badge>
            </div>

            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="size-3.5 shrink-0 text-primary" />
              <span>
                {booking.turf.area} · {booking.turf.address}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={booking.status} />
            <StatusBadge status={booking.paymentStatus} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 rounded-lg border border-border bg-muted/30 p-3 text-sm sm:grid-cols-3">
          <div className="flex items-center gap-2">
            <Calendar className="size-4 shrink-0 text-primary" />
            <span className="font-medium text-foreground">
              {formatDate(booking.bookingDate)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="size-4 shrink-0 text-primary" />
            <span className="font-medium text-foreground">
              {formatSlotRange(booking.startHour, booking.endHour)}
            </span>
          </div>
          <div className="sm:text-right">
            <span className="font-bold text-foreground">
              {formatTaka(booking.totalPrice)}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {viewer === "TURF_OWNER" ? (
              <>
                <span className="inline-flex items-center gap-1.5 text-foreground font-medium">
                  <User className="size-3.5 text-primary" />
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
          <p className="rounded-md border border-border bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
            Reason: <span className="text-foreground">{booking.cancelReason}</span>
          </p>
        ) : null}

        {actions ? (
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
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
        <Card key={index} className="border border-border shadow-none">
          <CardContent className="space-y-3 p-5">
            <div className="flex items-center justify-between">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-5 w-28 rounded-full" />
            </div>
            <Skeleton className="h-11 w-full rounded-lg" />
            <Skeleton className="h-4 w-40" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
