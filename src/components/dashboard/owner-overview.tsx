"use client";

import {
  AlertCircle,
  ArrowRight,
  CalendarCheck,
  ClipboardList,
  MapPin,
  Plus,
  Trophy,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { ChartCard } from "@/components/dashboard/chart-card";
import { StatCard, StatCardSkeleton } from "@/components/dashboard/stat-card";
import { StatusBreakdown } from "@/components/dashboard/status-breakdown";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Eyebrow } from "@/components/shared/eyebrow";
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
import { useAuth } from "@/hooks/use-auth";
import { useOwnerDashboard } from "@/hooks/use-dashboard";
import { formatDate, formatSlotRange, formatTaka } from "@/lib/format";
import { cn } from "@/lib/utils";

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function OwnerOverview() {
  const { user, isLoading: authLoading } = useAuth();
  const { data: stats, isPending, isError, error, refetch, isFetching } =
    useOwnerDashboard();

  if (authLoading || !user) {
    return <LoadingState rows={4} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <Eyebrow>Venue Owner Dashboard</Eyebrow>
          <h2 className="font-serif text-3xl font-semibold tracking-tight text-primary sm:text-4xl">
            {getTimeGreeting()}, {user.name.split(" ")[0]}.
          </h2>
          <p className="text-sm text-muted-foreground">
            Monitor your turf performance, incoming booking requests, and
            revenue.
          </p>
        </div>
        <Link
          href="/dashboard/owner/turfs/new"
          className={cn(
            buttonVariants({ size: "sm" }),
            "h-9 w-fit gap-1.5 rounded-xl bg-lime px-4 font-semibold text-lime-foreground hover:bg-lime/90",
          )}
        >
          <Plus className="size-4" />
          Add Turf
        </Link>
      </div>

      {stats && stats.pendingRequests > 0 ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-300 bg-amber-50/80 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-amber-700" />
            <div>
              <p className="text-sm font-semibold text-amber-950">
                {stats.pendingRequests} booking{" "}
                {stats.pendingRequests === 1
                  ? "request awaits"
                  : "requests await"}{" "}
                your approval
              </p>
              <p className="text-xs text-amber-900/80">
                Approve slots promptly so players can complete payment before
                the hold expires.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/owner/bookings"
            className={cn(
              buttonVariants({ size: "sm" }),
              "shrink-0 gap-1.5 rounded-xl bg-primary text-primary-foreground",
            )}
          >
            Review queue
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      ) : null}

      {isError ? (
        <ErrorState
          title="Could not load owner dashboard"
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
                  label="Total Earned"
                  value={formatTaka(stats.totalEarned)}
                  icon={Wallet}
                  subtext={`This month: ${formatTaka(stats.thisMonthEarned)}`}
                />
                <StatCard
                  tone="blue"
                  label="Total Turfs"
                  value={stats.totalTurfs}
                  icon={MapPin}
                  subtext={`${stats.approvedTurfs} approved · ${stats.pendingTurfs} pending`}
                />
                <StatCard
                  tone="peach"
                  label="Pending Requests"
                  value={stats.pendingRequests}
                  icon={ClipboardList}
                  subtext={`${stats.totalBookings} total bookings`}
                />
                <StatCard
                  tone="sage"
                  label="Upcoming"
                  value={stats.upcomingBookings}
                  icon={CalendarCheck}
                  subtext="Confirmed future slots"
                />
              </>
            )}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <ChartCard
                title="Revenue (Last 7 Days)"
                description="Verified SSLCommerz earnings per day (Asia/Dhaka)"
                data={stats?.revenueLast7Days ?? []}
                xKey="label"
                dataKey="amount"
                variant="area"
                seriesLabel="Earned"
                valueFormatter={formatTaka}
                isPending={isPending}
              />
            </div>
            <StatusBreakdown
              items={stats?.bookingsByStatus ?? []}
              total={stats?.totalBookings ?? 0}
              description="Across all your listed turfs"
              isPending={isPending}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card className="rounded-2xl border border-border bg-card shadow-[0_6px_24px_-16px_rgba(20,54,43,0.14)]">
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
                <div>
                  <CardTitle className="font-serif text-lg font-semibold text-primary">
                    Top Performing Turfs
                  </CardTitle>
                  <CardDescription>Ranked by verified revenue</CardDescription>
                </div>
                <Link
                  href="/dashboard/owner/turfs"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "gap-1 rounded-xl",
                  )}
                >
                  Manage
                  <ArrowRight className="size-3.5" />
                </Link>
              </CardHeader>
              <CardContent>
                {isPending ? (
                  <LoadingState rows={3} className="border-0 p-0" />
                ) : !stats || stats.topTurfs.length === 0 ? (
                  <EmptyState
                    icon={<Trophy className="size-5" />}
                    title="No turfs yet"
                    description="List your first sports venue to start receiving bookings."
                    action={
                      <Link
                        href="/dashboard/owner/turfs/new"
                        className={cn(
                          buttonVariants({ size: "sm" }),
                          "rounded-xl",
                        )}
                      >
                        Create turf
                      </Link>
                    }
                  />
                ) : (
                  <div className="divide-y divide-border/70">
                    {stats.topTurfs.map((turf, index) => (
                      <div
                        key={turf.turfId}
                        className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold text-primary">
                            {index + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-foreground">
                              {turf.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {turf.bookings}{" "}
                              {turf.bookings === 1 ? "booking" : "bookings"}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 text-sm font-semibold text-primary">
                          {formatTaka(turf.earned)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-border bg-card shadow-[0_6px_24px_-16px_rgba(20,54,43,0.14)]">
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
                <div>
                  <CardTitle className="font-serif text-lg font-semibold text-primary">
                    Recent Bookings
                  </CardTitle>
                  <CardDescription>
                    Latest requests across your turfs
                  </CardDescription>
                </div>
                <Link
                  href="/dashboard/owner/bookings"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "gap-1 rounded-xl",
                  )}
                >
                  All requests
                  <ArrowRight className="size-3.5" />
                </Link>
              </CardHeader>
              <CardContent>
                {isPending ? (
                  <LoadingState rows={3} className="border-0 p-0" />
                ) : !stats || stats.recentBookings.length === 0 ? (
                  <EmptyState
                    icon={<ClipboardList className="size-5" />}
                    title="No booking activity yet"
                    description="Incoming slot requests from players will appear here."
                  />
                ) : (
                  <div className="divide-y divide-border/70">
                    {stats.recentBookings.map((booking) => (
                      <div
                        key={booking.id}
                        className="flex flex-col gap-1.5 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <p className="truncate font-semibold text-foreground">
                            {booking.turf.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {booking.player.name} ·{" "}
                            {formatDate(booking.bookingDate)} ·{" "}
                            {formatSlotRange(
                              booking.startHour,
                              booking.endHour,
                            )}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-primary">
                            {formatTaka(booking.totalPrice)}
                          </span>
                          <StatusBadge status={booking.status} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
