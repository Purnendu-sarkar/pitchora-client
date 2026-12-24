"use client";

import {
  CalendarCheck,
  CheckCircle2,
  Compass,
  CreditCard,
  Download,
  Loader2,
  Pencil,
  Star,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  BookingCard,
  BookingCardSkeleton,
} from "@/components/booking/booking-card";
import {
  ReviewFormDialog,
  type ReviewDialogTarget,
} from "@/components/review/review-form-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { Button, buttonVariants } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCancelBooking, useMyBookings } from "@/hooks/use-bookings";
import { useInitiatePayment } from "@/hooks/use-payments";
import { formatHoldRemaining } from "@/lib/format";
import { getInvoiceDownloadUrl } from "@/lib/payment-api";
import { cn } from "@/lib/utils";
import type { Booking, BookingStatus } from "@/types/booking";

type StatusFilter = "ALL" | BookingStatus;

const PLAYER_TABS: Array<{ value: StatusFilter; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "PENDING_APPROVAL", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

export default function PlayerBookingsPage() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [page, setPage] = useState(1);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [reviewTarget, setReviewTarget] = useState<ReviewDialogTarget | null>(
    null,
  );

  const { data, isPending, isError, error, refetch, isFetching } =
    useMyBookings({
      status: statusFilter === "ALL" ? undefined : statusFilter,
      page,
      limit: 10,
    });

  const cancelMutation = useCancelBooking();
  const initiateMutation = useInitiatePayment();
  const [payingId, setPayingId] = useState<string | null>(null);

  const handlePayNow = (bookingId: string) => {
    setPayingId(bookingId);
    initiateMutation.mutate(bookingId, {
      onSuccess: ({ gatewayUrl }) => {
        window.location.assign(gatewayUrl);
      },
      onError: (err) => {
        setPayingId(null);
        toast.error(
          err instanceof Error
            ? err.message
            : "Could not start payment checkout.",
        );
      },
    });
  };

  const rawBookings = data?.data;
  const bookings = useMemo(() => {
    const list = [...(rawBookings ?? [])];
    const priority = (status: BookingStatus) => {
      if (status === "APPROVED") return 0;
      if (status === "PENDING_APPROVAL") return 1;
      if (status === "CONFIRMED") return 2;
      if (status === "COMPLETED") return 3;
      return 4;
    };
    list.sort((a, b) => {
      const pa = priority(a.status);
      const pb = priority(b.status);
      if (pa !== pb) return pa - pb;
      if (pa <= 2) {
        return a.bookingDate.localeCompare(b.bookingDate) || a.startHour - b.startHour;
      }
      return b.bookingDate.localeCompare(a.bookingDate) || b.startHour - a.startHour;
    });
    return list;
  }, [rawBookings]);
  const meta = data?.meta;

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;

    cancelMutation.mutate(
      { id: cancelTarget.id },
      {
        onSuccess: (res) => {
          setCancelTarget(null);
          toast.success(res.message);
        },
        onError: (err) => {
          toast.error(
            err instanceof Error ? err.message : "Could not cancel booking.",
          );
        },
      },
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Player Workspace"
        title="My Bookings"
        description="Track approval requests, payment hold windows, and confirmed match slots."
        action={
          <Link
            href="/turfs"
            className={cn(
              buttonVariants({ size: "sm" }),
              "h-9 gap-1.5 px-4 font-semibold",
            )}
          >
            <Compass className="size-4" />
            Browse turfs
          </Link>
        }
      />

      <Tabs
        value={statusFilter}
        onValueChange={(value) => {
          setStatusFilter(value as StatusFilter);
          setPage(1);
        }}
      >
        <TabsList className="h-auto flex-wrap">
          {PLAYER_TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {isPending ? (
        <BookingCardSkeleton count={3} />
      ) : isError ? (
        <ErrorState
          title="Could not load your bookings"
          message={
            error instanceof Error ? error.message : "Failed to fetch bookings."
          }
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={<CalendarCheck className="size-5" />}
          title={
            statusFilter === "ALL"
              ? "No bookings yet"
              : `No ${statusFilter.toLowerCase().replace("_", " ")} bookings`
          }
          description={
            statusFilter === "ALL"
              ? "Find an approved turf and request your first hourly match slot."
              : "Switch tabs or view all bookings."
          }
          action={
            statusFilter === "ALL" ? (
              <Link
                href="/turfs"
                className={cn(buttonVariants({ size: "sm" }), "gap-1.5")}
              >
                <Compass className="size-4" />
                Explore turfs
              </Link>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setStatusFilter("ALL");
                  setPage(1);
                }}
              >
                Show all bookings
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const canCancel =
              booking.status === "PENDING_APPROVAL" ||
              booking.status === "APPROVED";
            const canPayStatus =
              booking.status === "APPROVED" &&
              (booking.paymentStatus === "UNPAID" ||
                booking.paymentStatus === "FAILED");
            const isHoldExpired =
              formatHoldRemaining(booking.holdExpiresAt) === "Expired";
            const isPayingThis =
              payingId === booking.id && initiateMutation.isPending;
            const canDownloadInvoice = booking.paymentStatus === "PAID";
            const isCompleted = booking.status === "COMPLETED";
            const canWriteReview = isCompleted && !booking.hasReview;
            const isReviewed = isCompleted && booking.hasReview;

            return (
              <BookingCard
                key={booking.id}
                booking={booking}
                viewer="PLAYER"
                actions={
                  canCancel ||
                  canPayStatus ||
                  canDownloadInvoice ||
                  isCompleted ? (
                    <>
                      {canPayStatus ? (
                        isHoldExpired ? (
                          <span className="text-xs font-medium text-destructive">
                            Payment window expired
                          </span>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            disabled={initiateMutation.isPending}
                            onClick={() => handlePayNow(booking.id)}
                          >
                            {isPayingThis ? (
                              <>
                                <Loader2 className="size-3.5 animate-spin" />
                                Redirecting...
                              </>
                            ) : (
                              <>
                                <CreditCard className="size-3.5" />
                                Pay now
                              </>
                            )}
                          </Button>
                        )
                      ) : null}

                      {canDownloadInvoice ? (
                        <a
                          href={getInvoiceDownloadUrl(booking.id)}
                          className={cn(
                            buttonVariants({ variant: "outline", size: "sm" }),
                            "gap-1.5",
                          )}
                        >
                          <Download className="size-3.5" />
                          Download invoice
                        </a>
                      ) : null}

                      {canWriteReview ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setReviewTarget({
                              mode: "create",
                              turfSlug: booking.turf.slug,
                              turfName: booking.turf.name,
                            })
                          }
                          className="gap-1.5 rounded-xl border-primary/30 bg-tint-lime/60 text-primary hover:bg-tint-lime"
                        >
                          <Star className="size-3.5" />
                          Write a review
                        </Button>
                      ) : isReviewed ? (
                        <div className="inline-flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800">
                            <CheckCircle2 className="size-3.5" />
                            Reviewed
                            {booking.myReview
                              ? ` · ${booking.myReview.rating}/5`
                              : ""}
                          </span>
                          {booking.myReview ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                setReviewTarget({
                                  mode: "edit",
                                  turfSlug: booking.turf.slug,
                                  turfName: booking.turf.name,
                                  reviewId: booking.myReview!.id,
                                  initialRating: booking.myReview!.rating,
                                  initialComment: booking.myReview!.comment,
                                })
                              }
                              className="gap-1 rounded-xl"
                            >
                              <Pencil className="size-3" />
                              Edit review
                            </Button>
                          ) : null}
                        </div>
                      ) : null}

                      {canCancel ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={initiateMutation.isPending}
                          onClick={() => setCancelTarget(booking)}
                          className="text-destructive hover:text-destructive"
                        >
                          <XCircle className="size-3.5" />
                          Cancel booking
                        </Button>
                      ) : null}
                    </>
                  ) : undefined
                }
              />
            );
          })}

          {meta ? (
            <PaginationControls meta={meta} onPageChange={setPage} />
          ) : null}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open) setCancelTarget(null);
        }}
        title="Cancel booking?"
        description="This releases the slot immediately so other players can book it."
        confirmLabel="Cancel booking"
        isPending={cancelMutation.isPending}
        onConfirm={handleConfirmCancel}
      />

      <ReviewFormDialog
        target={reviewTarget}
        onOpenChange={(open) => {
          if (!open) setReviewTarget(null);
        }}
      />
    </div>
  );
}
