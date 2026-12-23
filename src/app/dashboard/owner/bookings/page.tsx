"use client";

import {
  CheckCircle2,
  ClipboardList,
  Loader2,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  BookingCard,
  BookingCardSkeleton,
} from "@/components/booking/booking-card";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  useApproveBooking,
  useCancelBooking,
  useCompleteBooking,
  useOwnerBookings,
  useRejectBooking,
} from "@/hooks/use-bookings";
import { isSlotEndedInDhaka } from "@/lib/format";
import type { Booking, BookingStatus } from "@/types/booking";

type StatusFilter = "ALL" | BookingStatus;

const OWNER_TABS: Array<{ value: StatusFilter; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "PENDING_APPROVAL", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

export default function OwnerBookingsPage() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [dateFilter, setDateFilter] = useState("");
  const [page, setPage] = useState(1);

  const [rejectTarget, setRejectTarget] = useState<Booking | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);

  const { data, isPending, isError, error, refetch, isFetching } =
    useOwnerBookings({
      status: statusFilter === "ALL" ? undefined : statusFilter,
      date: dateFilter || undefined,
      page,
      limit: 10,
    });

  const approveMutation = useApproveBooking();
  const rejectMutation = useRejectBooking();
  const cancelMutation = useCancelBooking();
  const completeMutation = useCompleteBooking();

  const bookings = data?.data ?? [];
  const meta = data?.meta;

  const isMutating =
    approveMutation.isPending ||
    rejectMutation.isPending ||
    cancelMutation.isPending ||
    completeMutation.isPending;

  const handleApprove = (booking: Booking) => {
    approveMutation.mutate(booking.id, {
      onSuccess: (res) => toast.success(res.message),
      onError: (err) =>
        toast.error(
          err instanceof Error ? err.message : "Could not approve booking.",
        ),
    });
  };

  const handleRejectSubmit = () => {
    if (!rejectTarget) return;
    const trimmed = rejectReason.trim();
    if (trimmed.length > 0 && trimmed.length < 3) {
      toast.error("Reason must be at least 3 characters if provided.");
      return;
    }

    rejectMutation.mutate(
      {
        id: rejectTarget.id,
        payload: trimmed ? { reason: trimmed } : {},
      },
      {
        onSuccess: (res) => {
          setRejectTarget(null);
          setRejectReason("");
          toast.success(res.message);
        },
        onError: (err) =>
          toast.error(
            err instanceof Error ? err.message : "Could not reject booking.",
          ),
      },
    );
  };

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    cancelMutation.mutate(
      { id: cancelTarget.id },
      {
        onSuccess: (res) => {
          setCancelTarget(null);
          toast.success(res.message);
        },
        onError: (err) =>
          toast.error(
            err instanceof Error ? err.message : "Could not cancel booking.",
          ),
      },
    );
  };

  const handleComplete = (booking: Booking) => {
    completeMutation.mutate(booking.id, {
      onSuccess: (res) => toast.success(res.message),
      onError: (err) =>
        toast.error(
          err instanceof Error ? err.message : "Could not complete booking.",
        ),
    });
  };

  const hasFilters = statusFilter !== "ALL" || Boolean(dateFilter);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Owner Workspace"
        title="Booking Requests"
        description="Pending requests appear first so you can approve, reject, cancel, or mark completed slots."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          value={statusFilter}
          onValueChange={(value) => {
            setStatusFilter(value as StatusFilter);
            setPage(1);
          }}
        >
          <TabsList className="h-auto flex-wrap">
            {OWNER_TABS.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-2">
          <Input
            type="date"
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter bookings by date"
            className="h-9 w-auto bg-card"
          />
          {dateFilter ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setDateFilter("");
                setPage(1);
              }}
            >
              <RotateCcw className="size-3.5" />
              Clear date
            </Button>
          ) : null}
        </div>
      </div>

      {isPending ? (
        <BookingCardSkeleton count={3} />
      ) : isError ? (
        <ErrorState
          title="Could not load booking requests"
          message={
            error instanceof Error ? error.message : "Failed to fetch bookings."
          }
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="size-5" />}
          title="No booking requests found"
          description={
            hasFilters
              ? "Try clearing the status or date filter."
              : "Booking requests from players will appear here."
          }
          action={
            hasFilters ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setStatusFilter("ALL");
                  setDateFilter("");
                  setPage(1);
                }}
              >
                Reset filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const isPendingApproval = booking.status === "PENDING_APPROVAL";
            const canCancel =
              booking.status === "PENDING_APPROVAL" ||
              booking.status === "APPROVED" ||
              booking.status === "CONFIRMED";
            const canComplete =
              booking.status === "CONFIRMED" &&
              isSlotEndedInDhaka(booking.bookingDate, booking.endHour);

            return (
              <BookingCard
                key={booking.id}
                booking={booking}
                viewer="TURF_OWNER"
                highlight={isPendingApproval}
                actions={
                  <>
                    {isPendingApproval ? (
                      <>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={isMutating}
                          onClick={() => handleApprove(booking)}
                          className="rounded-xl border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 hover:text-emerald-900"
                        >
                          <CheckCircle2 className="size-3.5" />
                          Approve
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={isMutating}
                          onClick={() => {
                            setRejectTarget(booking);
                            setRejectReason("");
                          }}
                          className="rounded-xl border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100 hover:text-rose-900"
                        >
                          <XCircle className="size-3.5" />
                          Reject
                        </Button>
                      </>
                    ) : null}

                    {canComplete ? (
                      <Button
                        type="button"
                        size="sm"
                        disabled={isMutating}
                        onClick={() => handleComplete(booking)}
                      >
                        <CheckCircle2 className="size-3.5" />
                        Mark completed
                      </Button>
                    ) : null}

                    {canCancel ? (
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        disabled={isMutating}
                        onClick={() => setCancelTarget(booking)}
                      >
                        Cancel
                      </Button>
                    ) : null}
                  </>
                }
              />
            );
          })}

          {meta ? (
            <PaginationControls meta={meta} onPageChange={setPage} />
          ) : null}
        </div>
      )}

      {/* Reject dialog with optional reason */}
      <Dialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open && !rejectMutation.isPending) {
            setRejectTarget(null);
          }
        }}
      >
        <DialogContent showCloseButton={!rejectMutation.isPending}>
          <DialogHeader>
            <DialogTitle>Reject booking request</DialogTitle>
            <DialogDescription>
              Optionally tell {rejectTarget?.player.name} why this slot request
              is declined. The slot will immediately reopen.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <Label htmlFor="booking-reject-reason">Reason (optional)</Label>
            <Textarea
              id="booking-reject-reason"
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Scheduled turf maintenance during that hour"
              disabled={rejectMutation.isPending}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={rejectMutation.isPending}
              onClick={() => setRejectTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={rejectMutation.isPending}
              onClick={handleRejectSubmit}
            >
              {rejectMutation.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Rejecting...
                </>
              ) : (
                "Reject request"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open) setCancelTarget(null);
        }}
        title="Cancel this booking?"
        description="Cancelling frees the slot immediately and notifies the player."
        confirmLabel="Cancel booking"
        isPending={cancelMutation.isPending}
        onConfirm={handleConfirmCancel}
      />
    </div>
  );
}
