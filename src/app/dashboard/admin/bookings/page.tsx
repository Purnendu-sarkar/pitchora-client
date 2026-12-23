"use client";

import { Ban, CalendarCheck, Loader2, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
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
import { useAdminBookings } from "@/hooks/use-admin";
import { useCancelBooking } from "@/hooks/use-bookings";
import { formatDate, formatSlotRange, formatTaka } from "@/lib/format";
import type { Booking, BookingStatus } from "@/types/booking";

type StatusFilter = "ALL" | BookingStatus;

const BOOKING_TABS: Array<{ value: StatusFilter; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "PENDING_APPROVAL", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "EXPIRED", label: "Expired" },
];

const CANCELLABLE_STATUSES = new Set<BookingStatus>([
  "PENDING_APPROVAL",
  "APPROVED",
  "CONFIRMED",
]);

export default function AdminBookingsPage() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState("");

  useEffect(() => {
    const trimmed = searchInput.trim();
    const timer = setTimeout(() => {
      setDebouncedSearch(trimmed);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isPending, isError, error, refetch, isFetching } =
    useAdminBookings({
      status: statusFilter === "ALL" ? undefined : statusFilter,
      search: debouncedSearch || undefined,
      page,
      limit: 10,
    });

  const cancelMutation = useCancelBooking();

  const bookings = data?.data ?? [];
  const meta = data?.meta;
  const hasFilters = statusFilter !== "ALL" || Boolean(debouncedSearch);

  const handleOpenCancel = (booking: Booking) => {
    setCancelTarget(booking);
    setCancelReason("");
  };

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    const trimmed = cancelReason.trim();
    cancelMutation.mutate(
      {
        id: cancelTarget.id,
        payload: trimmed ? { reason: trimmed } : {},
      },
      {
        onSuccess: (res) => {
          setCancelTarget(null);
          setCancelReason("");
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

  const columns = useMemo<DataTableColumn<Booking>[]>(
    () => [
      {
        id: "booking",
        header: "Booking",
        sortable: true,
        sortValue: (row) => `${row.bookingDate}-${String(row.startHour).padStart(2, "0")}`,
        cellClassName: "min-w-48 whitespace-normal",
        cell: (booking) => (
          <div className="space-y-0.5">
            <Link
              href={`/turfs/${booking.turf.slug}`}
              className="font-medium text-foreground hover:text-primary hover:underline"
            >
              {booking.turf.name}
            </Link>
            <p className="text-xs text-muted-foreground">
              {formatDate(booking.bookingDate)} ·{" "}
              {formatSlotRange(booking.startHour, booking.endHour)}
            </p>
          </div>
        ),
      },
      {
        id: "player",
        header: "Player",
        sortable: true,
        sortValue: (row) => row.player.name.toLowerCase(),
        cellClassName: "min-w-40 whitespace-normal",
        cell: (booking) => (
          <div className="space-y-0.5">
            <p className="font-medium text-foreground">{booking.player.name}</p>
            {booking.player.email ? (
              <p className="text-xs text-muted-foreground">
                {booking.player.email}
              </p>
            ) : null}
          </div>
        ),
      },
      {
        id: "owner",
        header: "Owner",
        cellClassName: "min-w-32 whitespace-normal",
        cell: (booking) => (
          <span className="text-sm text-foreground">
            {booking.turf.owner.name}
          </span>
        ),
      },
      {
        id: "amount",
        header: "Amount",
        sortable: true,
        sortValue: (row) => row.totalPrice,
        cellClassName: "font-semibold",
        cell: (booking) => formatTaka(booking.totalPrice),
      },
      {
        id: "status",
        header: "Booking Status",
        cell: (booking) => <StatusBadge status={booking.status} />,
      },
      {
        id: "payment",
        header: "Payment",
        cell: (booking) => <StatusBadge status={booking.paymentStatus} />,
      },
      {
        id: "actions",
        header: "Actions",
        headerClassName: "text-right",
        cellClassName: "text-right",
        cell: (booking) =>
          CANCELLABLE_STATUSES.has(booking.status) ? (
            <Button
              type="button"
              variant="outline"
              size="xs"
              className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() => handleOpenCancel(booking)}
            >
              <Ban className="size-3" />
              Cancel
            </Button>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Platform Oversight"
        title="All Bookings"
        description="Search bookings by player or turf, inspect booking and payment states, and cancel active slots."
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
            {BOOKING_TABS.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search turf, player name or email..."
            aria-label="Search bookings"
            className="h-9 bg-card pl-9"
          />
        </div>
      </div>

      <DataTable
        data={bookings}
        columns={columns}
        getRowKey={(row) => row.id}
        isPending={isPending}
        isError={isError}
        error={error}
        isFetching={isFetching}
        onRetry={() => void refetch()}
        errorTitle="Could not load bookings"
        meta={meta}
        onPageChange={setPage}
        emptyIcon={<CalendarCheck className="size-5" />}
        emptyTitle="No bookings found"
        emptyDescription={
          hasFilters
            ? "No bookings match your search or status filter."
            : "Bookings will appear here once players submit requests."
        }
        emptyAction={
          hasFilters ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setStatusFilter("ALL");
                setSearchInput("");
                setDebouncedSearch("");
                setPage(1);
              }}
            >
              Reset filters
            </Button>
          ) : undefined
        }
      />

      <Dialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open && !cancelMutation.isPending) {
            setCancelTarget(null);
            setCancelReason("");
          }
        }}
      >
        <DialogContent showCloseButton={!cancelMutation.isPending}>
          <DialogHeader>
            <DialogTitle>Cancel Booking</DialogTitle>
            <DialogDescription>
              Cancel{" "}
              <span className="font-medium text-foreground">
                {cancelTarget?.player.name}
              </span>
              &apos;s booking at{" "}
              <span className="font-medium text-foreground">
                {cancelTarget?.turf.name}
              </span>{" "}
              ({cancelTarget ? formatDate(cancelTarget.bookingDate) : ""} ·{" "}
              {cancelTarget
                ? formatSlotRange(cancelTarget.startHour, cancelTarget.endHour)
                : ""}
              )? This releases the slot and notifies both player and owner.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 py-2">
            <Label htmlFor="admin-cancel-reason">Reason (optional)</Label>
            <Textarea
              id="admin-cancel-reason"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              maxLength={500}
              rows={3}
              placeholder="e.g. Policy violation or emergency venue closure"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={cancelMutation.isPending}
              onClick={() => {
                setCancelTarget(null);
                setCancelReason("");
              }}
            >
              Keep booking
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={cancelMutation.isPending}
              onClick={handleConfirmCancel}
            >
              {cancelMutation.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Cancelling...
                </>
              ) : (
                "Confirm cancel"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
