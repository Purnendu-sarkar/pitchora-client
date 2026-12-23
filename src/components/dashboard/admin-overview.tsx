"use client";

import {
  AlertCircle,
  ArrowRight,
  CalendarCheck,
  MapPin,
  Users,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { ChartCard } from "@/components/dashboard/chart-card";
import { StatCard, StatCardSkeleton } from "@/components/dashboard/stat-card";
import {
  RoleBreakdown,
  StatusBreakdown,
} from "@/components/dashboard/status-breakdown";
import { PaymentTable } from "@/components/payment/payment-table";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/shared/data-table";
import { ErrorState } from "@/components/shared/error-state";
import { Eyebrow } from "@/components/shared/eyebrow";
import { LoadingState } from "@/components/shared/loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useAdminDashboard } from "@/hooks/use-dashboard";
import { formatDate, formatSlotRange, formatTaka } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Booking } from "@/types/booking";

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function AdminOverview() {
  const { user, isLoading: authLoading } = useAuth();
  const { data: stats, isPending, isError, error, refetch, isFetching } =
    useAdminDashboard();

  const recentBookingColumns = useMemo<DataTableColumn<Booking>[]>(
    () => [
      {
        id: "turf",
        header: "Turf & Slot",
        cellClassName: "min-w-44 whitespace-normal",
        cell: (booking) => (
          <div>
            <p className="font-semibold text-foreground">{booking.turf.name}</p>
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
        cellClassName: "min-w-32 whitespace-normal",
        cell: (booking) => (
          <div>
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
        id: "amount",
        header: "Amount",
        cellClassName: "font-semibold text-primary",
        cell: (booking) => formatTaka(booking.totalPrice),
      },
      {
        id: "status",
        header: "Status",
        cell: (booking) => <StatusBadge status={booking.status} />,
      },
      {
        id: "payment",
        header: "Payment",
        cell: (booking) => <StatusBadge status={booking.paymentStatus} />,
      },
    ],
    [],
  );

  if (authLoading || !user) {
    return <LoadingState rows={4} />;
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <Eyebrow>Admin Console</Eyebrow>
        <h2 className="font-serif text-3xl font-semibold tracking-tight text-primary sm:text-4xl">
          {getTimeGreeting()}, {user.name.split(" ")[0]}.
        </h2>
        <p className="text-sm text-muted-foreground">
          Platform metrics, moderation queues, and live SSLCommerz volume.
        </p>
      </div>

      {stats && stats.pendingTurfs > 0 ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-300 bg-amber-50/80 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-amber-700" />
            <div>
              <p className="text-sm font-semibold text-amber-950">
                {stats.pendingTurfs} turf{" "}
                {stats.pendingTurfs === 1
                  ? "submission is"
                  : "submissions are"}{" "}
                waiting for moderation
              </p>
              <p className="text-xs text-amber-900/80">
                Review facility details before approving them for public
                booking.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/admin/turfs"
            className={cn(
              buttonVariants({ size: "sm" }),
              "shrink-0 gap-1.5 rounded-xl bg-primary text-primary-foreground",
            )}
          >
            Moderate turfs
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      ) : null}

      {isError ? (
        <ErrorState
          title="Could not load admin dashboard"
          message={
            error instanceof Error ? error.message : "Failed to load statistics."
          }
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {isPending || !stats ? (
              <>
                <StatCardSkeleton />
                <StatCardSkeleton />
                <StatCardSkeleton />
                <StatCardSkeleton />
              </>
            ) : (
              <>
                <StatCard
                  tone="lime"
                  label="Platform Revenue"
                  value={formatTaka(stats.totalRevenue)}
                  icon={Wallet}
                  subtext={`${stats.successPayments} verified payments`}
                />
                <StatCard
                  tone="blue"
                  label="Users"
                  value={stats.totalUsers}
                  icon={Users}
                  subtext={`${stats.totalPlayers} players · ${stats.totalOwners} owners · ${stats.blockedUsers} blocked`}
                />
                <StatCard
                  tone="peach"
                  label="Turfs"
                  value={stats.totalTurfs}
                  icon={MapPin}
                  subtext={`${stats.pendingTurfs} pending approval`}
                />
                <StatCard
                  tone="sage"
                  label="Bookings"
                  value={stats.totalBookings}
                  icon={CalendarCheck}
                  subtext="All platform bookings"
                />
              </>
            )}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <ChartCard
                title="Platform Revenue (Last 7 Days)"
                description="Verified SSLCommerz transactions per day (Asia/Dhaka)"
                data={stats?.revenueLast7Days ?? []}
                xKey="label"
                dataKey="amount"
                variant="area"
                seriesLabel="Revenue"
                valueFormatter={formatTaka}
                isPending={isPending}
              />
            </div>
            <div className="space-y-6">
              <RoleBreakdown
                items={stats?.usersByRole ?? []}
                total={stats?.totalUsers ?? 0}
                isPending={isPending}
              />
              <StatusBreakdown
                items={stats?.bookingsByStatus ?? []}
                total={stats?.totalBookings ?? 0}
                isPending={isPending}
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-serif text-lg font-semibold text-primary">
                  Recent Bookings
                </h3>
                <p className="text-xs text-muted-foreground">
                  Latest 5 bookings across all venues
                </p>
              </div>
              <Link
                href="/dashboard/admin/bookings"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "gap-1 rounded-xl",
                )}
              >
                All bookings
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
            <DataTable
              data={stats?.recentBookings ?? []}
              columns={recentBookingColumns}
              getRowKey={(row) => row.id}
              isPending={isPending}
              isError={false}
              emptyTitle="No bookings yet"
              emptyDescription="Platform bookings will appear here."
              skeletonRows={4}
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-serif text-lg font-semibold text-primary">
                  Recent Payments
                </h3>
                <p className="text-xs text-muted-foreground">
                  Latest 5 SSLCommerz payment attempts
                </p>
              </div>
              <Link
                href="/dashboard/admin/payments"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "gap-1 rounded-xl",
                )}
              >
                All payments
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
            <PaymentTable
              payments={stats?.recentPayments ?? []}
              viewerRole="ADMIN"
              isPending={isPending}
              isError={false}
              error={null}
              isFetching={isFetching}
              onRetry={() => void refetch()}
              emptyDescription="No payment attempts recorded yet."
            />
          </div>
        </>
      )}
    </div>
  );
}
