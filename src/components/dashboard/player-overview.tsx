"use client";

import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Compass,
  Star,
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
import { usePlayerDashboard } from "@/hooks/use-dashboard";
import { formatDate, formatSlotRange, formatTaka } from "@/lib/format";
import { cn } from "@/lib/utils";

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function PlayerOverview() {
  const { user, isLoading: authLoading } = useAuth();
  const { data: stats, isPending, isError, error, refetch, isFetching } =
    usePlayerDashboard();

  if (authLoading || !user) {
    return <LoadingState rows={4} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <Eyebrow>Player Dashboard</Eyebrow>
          <h2 className="font-serif text-3xl font-semibold tracking-tight text-primary sm:text-4xl">
            {getTimeGreeting()}, {user.name.split(" ")[0]}.
          </h2>
          <p className="text-sm text-muted-foreground">
            Track upcoming turf sessions, approvals, and verified payments.
          </p>
        </div>
        <Link
          href="/turfs"
          className={cn(
            buttonVariants({ size: "sm" }),
            "h-9 w-fit gap-1.5 rounded-xl bg-lime px-4 font-semibold text-lime-foreground hover:bg-lime/90",
          )}
        >
          <Compass className="size-4" />
          Browse Turfs
          <ArrowUpRight className="size-3.5" />
        </Link>
      </div>

      {stats && stats.awaitingPayment > 0 ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-300 bg-amber-50/80 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-amber-700" />
            <div>
              <p className="text-sm font-semibold text-amber-950">
                {stats.awaitingPayment} approved{" "}
                {stats.awaitingPayment === 1 ? "booking is" : "bookings are"}{" "}
                awaiting payment
              </p>
              <p className="text-xs text-amber-900/80">
                Complete SSLCommerz checkout before the 30-minute hold expires.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/player/bookings"
            className={cn(
              buttonVariants({ size: "sm" }),
              "shrink-0 gap-1.5 rounded-xl bg-primary text-primary-foreground",
            )}
          >
            Pay now
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      ) : null}

      {stats && stats.awaitingReview > 0 ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-primary/20 bg-tint-lime/55 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Star className="mt-0.5 size-5 shrink-0 text-primary" />
            <div>
              <p className="text-sm font-semibold text-primary">
                {stats.awaitingReview} completed{" "}
                {stats.awaitingReview === 1 ? "venue is" : "venues are"}{" "}
                awaiting your review
              </p>
              <p className="text-xs text-foreground/75">
                Rate your pitch experience to help other Dhaka players choose.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/player/bookings"
            className={cn(
              buttonVariants({ size: "sm" }),
              "shrink-0 gap-1.5 rounded-xl bg-primary text-primary-foreground",
            )}
          >
            Write a review
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      ) : null}

      {isError ? (
        <ErrorState
          title="Could not load player dashboard"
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
                  label="Total Bookings"
                  value={stats.totalBookings}
                  icon={CalendarCheck}
                  subtext={
                    stats.pendingApprovals > 0
                      ? `${stats.pendingApprovals} pending approval`
                      : "All requests"
                  }
                />
                <StatCard
                  tone="blue"
                  label="Upcoming"
                  value={stats.upcomingBookings}
                  icon={Clock}
                  subtext="Confirmed future slots"
                />
                <StatCard
                  tone="peach"
                  label="Completed"
                  value={stats.completedBookings}
                  icon={CheckCircle2}
                  subtext={
                    stats.reviewsGivenCount > 0 &&
                    stats.averageRatingGiven !== null
                      ? `${stats.reviewsGivenCount} reviewed · avg ${stats.averageRatingGiven.toFixed(1)}★`
                      : "Played sessions"
                  }
                />
                <StatCard
                  tone="sage"
                  label="Total Spent"
                  value={formatTaka(stats.totalSpent)}
                  icon={Wallet}
                  subtext="Verified SSLCommerz payments"
                />
              </>
            )}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <ChartCard
                title="Booking Activity (Last 7 Days)"
                description="Bookings requested per day (Asia/Dhaka)"
                data={stats?.last7Days ?? []}
                xKey="label"
                dataKey="bookings"
                variant="bar"
                seriesLabel="Bookings"
                valueFormatter={(value) => `${Math.round(value)}`}
                isPending={isPending}
              />
            </div>
            <StatusBreakdown
              items={stats?.bookingsByStatus ?? []}
              total={stats?.totalBookings ?? 0}
              description="Distribution across booking stages"
              isPending={isPending}
            />
          </div>

          <Card className="rounded-2xl border border-border bg-card shadow-[0_6px_24px_-16px_rgba(20,54,43,0.14)]">
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
              <div>
                <CardTitle className="font-serif text-lg font-semibold text-primary">
                  Recent Bookings
                </CardTitle>
                <CardDescription>
                  Your latest 5 turf slot requests and confirmed matches
                </CardDescription>
              </div>
              <Link
                href="/dashboard/player/bookings"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "gap-1 rounded-xl",
                )}
              >
                All bookings
                <ArrowRight className="size-3.5" />
              </Link>
            </CardHeader>
            <CardContent>
              {isPending ? (
                <LoadingState rows={3} className="border-0 p-0" />
              ) : !stats || stats.recentBookings.length === 0 ? (
                <EmptyState
                  icon={<CalendarCheck className="size-5" />}
                  title="No bookings yet"
                  description="Browse approved Dhaka turfs and reserve your first hour."
                  action={
                    <Link
                      href="/turfs"
                      className={cn(buttonVariants({ size: "sm" }), "rounded-xl")}
                    >
                      Explore turfs
                    </Link>
                  }
                />
              ) : (
                <div className="divide-y divide-border/70">
                  {stats.recentBookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="flex flex-col gap-2 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <Link
                          href={`/turfs/${booking.turf.slug}`}
                          className="font-semibold text-foreground hover:text-primary hover:underline"
                        >
                          {booking.turf.name}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(booking.bookingDate)} ·{" "}
                          {formatSlotRange(booking.startHour, booking.endHour)}{" "}
                          · {booking.turf.area}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-primary">
                          {formatTaka(booking.totalPrice)}
                        </span>
                        <StatusBadge status={booking.status} />
                        <StatusBadge status={booking.paymentStatus} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
