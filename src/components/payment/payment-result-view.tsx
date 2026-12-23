"use client";

import {
  AlertCircle,
  CheckCircle2,
  Download,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { Container } from "@/components/shared/container";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useBooking } from "@/hooks/use-bookings";
import { ApiError } from "@/lib/api-client";
import { formatDate, formatSlotRange, formatTaka } from "@/lib/format";
import { getInvoiceDownloadUrl } from "@/lib/payment-api";
import { cn } from "@/lib/utils";

export function PaymentResultView({
  variant,
}: {
  variant: "success" | "failed";
}) {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId");
  const retriedRef = useRef(false);

  const { data: booking, isPending, isError, error, refetch, isFetching } =
    useBooking(bookingId);

  // If browser returned right before validation settled, refetch once after 2s
  useEffect(() => {
    if (
      variant !== "success" ||
      !booking ||
      booking.status !== "APPROVED" ||
      retriedRef.current
    ) {
      return;
    }

    retriedRef.current = true;
    const timer = setTimeout(() => {
      void refetch();
    }, 2000);
    return () => clearTimeout(timer);
  }, [booking, refetch, variant]);

  if (!bookingId) {
    return (
      <Container className="max-w-xl py-12">
        <EmptyState
          title="Missing booking reference"
          description="Return to your bookings page to check payment status."
          action={
            <Link
              href="/dashboard/player/bookings"
              className={cn(buttonVariants({ size: "sm" }))}
            >
              Go to My Bookings
            </Link>
          }
        />
      </Container>
    );
  }

  if (isPending) {
    return (
      <Container className="max-w-xl py-12">
        <LoadingState rows={4} />
      </Container>
    );
  }

  if (isError) {
    if (error instanceof ApiError && error.status === 401) {
      return (
        <Container className="max-w-xl py-12">
          <EmptyState
            title="Sign in to view payment status"
            description="Your session expired or you are signed out."
            action={
              <Link
                href={`/login?next=${encodeURIComponent(
                  `/payment/${variant}?bookingId=${bookingId}`,
                )}`}
                className={cn(buttonVariants({ size: "sm" }))}
              >
                Sign in
              </Link>
            }
          />
        </Container>
      );
    }

    return (
      <Container className="max-w-xl py-12">
        <ErrorState
          title="Could not verify booking status"
          message={
            error instanceof Error ? error.message : "Failed to load booking."
          }
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      </Container>
    );
  }

  if (!booking) {
    return null;
  }

  const isConfirmedPaid =
    (booking.status === "CONFIRMED" || booking.status === "COMPLETED") &&
    booking.paymentStatus === "PAID";

  if (isConfirmedPaid) {
    return (
      <Container className="max-w-xl py-12">
        <Card className="rounded-2xl border border-border bg-card shadow-[0_10px_30px_-18px_rgba(20,54,43,0.18)]">
          <CardHeader className="space-y-3 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-tint-lime text-primary">
              <CheckCircle2 className="size-6" />
            </div>
            <CardTitle className="font-serif text-2xl font-semibold text-primary sm:text-3xl">
              Payment confirmed
            </CardTitle>
            <CardDescription>
              Your booking is locked in and your invoice is ready to download.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="space-y-2.5 rounded-2xl border border-border/80 bg-cream/70 p-4 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Turf</span>
                <span className="font-semibold text-foreground">
                  {booking.turf.name}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Date</span>
                <span className="font-medium text-foreground">
                  {formatDate(booking.bookingDate)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Time slot</span>
                <span className="font-medium text-foreground">
                  {formatSlotRange(booking.startHour, booking.endHour)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Amount paid</span>
                <span className="font-bold text-foreground">
                  {formatTaka(booking.totalPrice)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Status</span>
                <div className="flex items-center gap-1.5">
                  <StatusBadge status={booking.status} />
                  <StatusBadge status={booking.paymentStatus} />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <a
                href={getInvoiceDownloadUrl(booking.id)}
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-10 flex-1 gap-2 rounded-xl bg-lime font-semibold text-lime-foreground hover:bg-lime/90",
                )}
              >
                <Download className="size-4" />
                Download invoice
              </a>
              <Link
                href="/dashboard/player/bookings"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-10 flex-1 rounded-xl font-semibold",
                )}
              >
                My Bookings
              </Link>
            </div>
          </CardContent>
        </Card>
      </Container>
    );
  }

  return (
    <Container className="max-w-xl py-12">
      <Card className="rounded-2xl border border-border bg-card shadow-[0_10px_30px_-18px_rgba(20,54,43,0.18)]">
        <CardHeader className="space-y-3 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <AlertCircle className="size-6" />
          </div>
          <CardTitle className="font-serif text-2xl font-semibold text-primary sm:text-3xl">
            {booking.status === "EXPIRED"
              ? "Payment window expired"
              : "Payment not completed"}
          </CardTitle>
          <CardDescription>
            {booking.status === "EXPIRED"
              ? "The 30-minute payment hold elapsed and the slot was released."
              : "Your slot is not confirmed yet. If your hold is still active, you can retry payment from My Bookings."}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="space-y-2.5 rounded-2xl border border-border/80 bg-cream/70 p-4 text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Turf</span>
              <span className="font-semibold text-foreground">
                {booking.turf.name}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Slot</span>
              <span className="font-medium text-foreground">
                {formatDate(booking.bookingDate)} ·{" "}
                {formatSlotRange(booking.startHour, booking.endHour)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Current status</span>
              <div className="flex items-center gap-1.5">
                <StatusBadge status={booking.status} />
                <StatusBadge status={booking.paymentStatus} />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <Link
              href="/dashboard/player/bookings"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-10 flex-1 gap-2 rounded-xl bg-lime font-semibold text-lime-foreground hover:bg-lime/90",
              )}
            >
              <RefreshCw className="size-4" />
              Back to My Bookings
            </Link>
            <Link
              href="/turfs"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-10 flex-1 rounded-xl font-semibold",
              )}
            >
              Browse turfs
            </Link>
          </div>
        </CardContent>
      </Card>
    </Container>
  );
}
