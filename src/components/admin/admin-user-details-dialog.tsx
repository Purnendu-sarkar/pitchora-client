"use client";

import {
  Building2,
  Calendar,
  CreditCard,
  Heart,
  Mail,
  Phone,
  Shield,
  Star,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAdminUserDetails } from "@/hooks/use-admin";
import { formatDate, formatSlotRange, formatTaka } from "@/lib/format";
import { roleLabel, type User } from "@/types/auth";
import type { BookingStatus } from "@/types/booking";
import { SPORT_TYPE_LABELS, type SportType } from "@/types/turf";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
  }
  return (parts[0] ?? "U").slice(0, 2).toUpperCase();
}

export function AdminUserDetailsDialog({
  user,
  onOpenChange,
}: {
  user: User | null;
  onOpenChange: (open: boolean) => void;
}) {
  const { data, isPending, isError, error, refetch, isFetching } =
    useAdminUserDetails(user?.id ?? null);

  const profile = data?.user ?? user;

  return (
    <Dialog open={Boolean(user)} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl text-primary">
            User Details
          </DialogTitle>
          <DialogDescription>
            Account overview and role-specific activity from the database.
          </DialogDescription>
        </DialogHeader>

        {profile ? (
          <div className="space-y-5 pt-1">
            {/* Header */}
            <div className="flex flex-col gap-3 rounded-2xl border border-border bg-cream/70 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3.5">
                <Avatar size="lg">
                  {profile.avatarUrl ? (
                    <AvatarImage src={profile.avatarUrl} alt={profile.name} />
                  ) : null}
                  <AvatarFallback className="bg-primary text-sm font-semibold text-lime">
                    {getInitials(profile.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 space-y-1">
                  <p className="truncate font-serif text-lg font-semibold text-primary">
                    {profile.name}
                  </p>
                  <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                    <Mail className="size-3.5 shrink-0" />
                    <span className="truncate">{profile.email}</span>
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="size-3.5" />
                      Joined {formatDate(profile.createdAt)}
                    </span>
                    {profile.phone ? (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="size-3.5" />
                        {profile.phone}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <Badge variant="outline" className="font-medium">
                  {roleLabel(profile.role)}
                </Badge>
                <StatusBadge status={profile.status} />
              </div>
            </div>

            {isPending ? (
              <LoadingState rows={4} className="border-0 p-0" />
            ) : isError ? (
              <ErrorState
                title="Could not load user activity"
                message={
                  error instanceof Error
                    ? error.message
                    : "Failed to load user details."
                }
                onRetry={() => void refetch()}
                isRetrying={isFetching}
              />
            ) : data ? (
              <>
                {/* PLAYER stats */}
                {data.playerStats ? (
                  <div className="space-y-5">
                    {/* Summary KPIs */}
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <div className="rounded-xl border border-border bg-tint-lime/55 p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Bookings
                        </p>
                        <p className="mt-1 font-serif text-xl font-semibold text-primary">
                          {data.playerStats.bookingsSummary.total}
                        </p>
                      </div>
                      <div className="rounded-xl border border-border bg-tint-blue/55 p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Total Paid
                        </p>
                        <p className="mt-1 font-serif text-xl font-semibold text-primary">
                          {formatTaka(data.playerStats.paymentsSummary.totalPaid)}
                        </p>
                      </div>
                      <div className="rounded-xl border border-border bg-tint-peach/55 p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Wishlist
                        </p>
                        <p className="mt-1 font-serif text-xl font-semibold text-primary">
                          {data.playerStats.wishlistCount}
                        </p>
                      </div>
                      <div className="rounded-xl border border-border bg-tint-sage/75 p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Reviews
                        </p>
                        <p className="mt-1 font-serif text-xl font-semibold text-primary">
                          {data.playerStats.reviewsSummary.count}
                          {data.playerStats.reviewsSummary.avgRating !== null
                            ? ` (${data.playerStats.reviewsSummary.avgRating.toFixed(1)}★)`
                            : ""}
                        </p>
                      </div>
                    </div>

                    {Object.keys(data.playerStats.bookingsSummary.byStatus)
                      .length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(
                          data.playerStats.bookingsSummary.byStatus,
                        ).map(([status, count]) => (
                          <div
                            key={status}
                            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-xs"
                          >
                            <StatusBadge status={status as BookingStatus} />
                            <span className="font-semibold text-foreground">
                              {count}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : null}

                    {/* Recent Bookings */}
                    <section className="space-y-2">
                      <h3 className="flex items-center gap-1.5 text-sm font-semibold text-primary">
                        <Calendar className="size-4 text-olive" />
                        Recent Bookings
                      </h3>
                      {data.playerStats.recentBookings.length === 0 ? (
                        <p className="rounded-xl border border-border bg-muted/30 p-3 text-xs text-muted-foreground">
                          No bookings recorded yet.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {data.playerStats.recentBookings.map((b) => (
                            <div
                              key={b.id}
                              className="flex flex-col gap-1.5 rounded-xl border border-border bg-card p-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                            >
                              <div className="min-w-0 space-y-0.5">
                                <Link
                                  href={`/turfs/${b.turf.slug}`}
                                  className="block truncate font-semibold text-foreground hover:text-primary hover:underline"
                                >
                                  {b.turf.name}
                                </Link>
                                <p className="text-muted-foreground">
                                  {formatDate(b.bookingDate)} ·{" "}
                                  {formatSlotRange(b.startHour, b.endHour)} ·{" "}
                                  {b.turf.area}
                                </p>
                              </div>
                              <div className="flex shrink-0 items-center gap-2">
                                <span className="font-semibold text-primary">
                                  {formatTaka(b.totalPrice)}
                                </span>
                                <StatusBadge status={b.status} />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </section>

                    {/* Recent Payments */}
                    <section className="space-y-2">
                      <h3 className="flex items-center gap-1.5 text-sm font-semibold text-primary">
                        <CreditCard className="size-4 text-olive" />
                        Recent Payments
                      </h3>
                      {data.playerStats.recentPayments.length === 0 ? (
                        <p className="rounded-xl border border-border bg-muted/30 p-3 text-xs text-muted-foreground">
                          No payment attempts yet.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {data.playerStats.recentPayments.map((p) => (
                            <div
                              key={p.id}
                              className="flex flex-col gap-1 rounded-xl border border-border bg-card p-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                            >
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-foreground">
                                  {p.turfName}
                                </p>
                                <p className="truncate font-mono text-[11px] text-muted-foreground">
                                  {p.transactionId} ·{" "}
                                  {formatDate(p.paidAt ?? p.createdAt)}
                                </p>
                              </div>
                              <div className="flex shrink-0 items-center gap-2">
                                <span className="font-semibold text-primary">
                                  {formatTaka(p.amount)}
                                </span>
                                <StatusBadge status={p.status} />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </section>

                    {/* Wishlist */}
                    <section className="space-y-2">
                      <h3 className="flex items-center gap-1.5 text-sm font-semibold text-primary">
                        <Heart className="size-4 text-olive" />
                        Wishlist Turfs ({data.playerStats.wishlistCount})
                      </h3>
                      {data.playerStats.wishlistTurfs.length === 0 ? (
                        <p className="rounded-xl border border-border bg-muted/30 p-3 text-xs text-muted-foreground">
                          No wishlisted turfs.
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {data.playerStats.wishlistTurfs.map((t) => (
                            <Link
                              key={t.id}
                              href={`/turfs/${t.slug}`}
                              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-1.5 text-xs hover:border-primary/40"
                            >
                              <span className="font-medium text-foreground">
                                {t.name}
                              </span>
                              <span className="text-muted-foreground">
                                · {t.area} ({formatTaka(t.pricePerHour)}/hr)
                              </span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </section>

                    {/* Recent Reviews */}
                    <section className="space-y-2">
                      <h3 className="flex items-center gap-1.5 text-sm font-semibold text-primary">
                        <Star className="size-4 text-olive" />
                        Recent Reviews
                      </h3>
                      {data.playerStats.recentReviews.length === 0 ? (
                        <p className="rounded-xl border border-border bg-muted/30 p-3 text-xs text-muted-foreground">
                          No reviews submitted yet.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {data.playerStats.recentReviews.map((r) => (
                            <div
                              key={r.id}
                              className="space-y-1 rounded-xl border border-border bg-card p-3 text-xs"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold text-foreground">
                                  {r.turf.name}
                                </span>
                                <span className="font-semibold text-primary">
                                  {r.rating}/5 ★ · {formatDate(r.createdAt)}
                                </span>
                              </div>
                              {r.comment ? (
                                <p className="text-muted-foreground">
                                  {r.comment}
                                </p>
                              ) : null}
                            </div>
                          ))}
                        </div>
                      )}
                    </section>
                  </div>
                ) : null}

                {/* TURF_OWNER stats */}
                {data.ownerStats ? (
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="rounded-xl border border-border bg-tint-lime/55 p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Listed Turfs
                        </p>
                        <p className="mt-1 font-serif text-xl font-semibold text-primary">
                          {data.ownerStats.turfCount}
                        </p>
                      </div>
                      <div className="rounded-xl border border-border bg-tint-blue/55 p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Bookings Received
                        </p>
                        <p className="mt-1 font-serif text-xl font-semibold text-primary">
                          {data.ownerStats.bookingsSummary.total}
                        </p>
                      </div>
                      <div className="rounded-xl border border-border bg-tint-peach/55 p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Total Earnings
                        </p>
                        <p className="mt-1 font-serif text-xl font-semibold text-primary">
                          {formatTaka(data.ownerStats.earningsTotal)}
                        </p>
                      </div>
                    </div>

                    {Object.keys(data.ownerStats.bookingsSummary.byStatus)
                      .length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(
                          data.ownerStats.bookingsSummary.byStatus,
                        ).map(([status, count]) => (
                          <div
                            key={status}
                            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-xs"
                          >
                            <StatusBadge status={status as BookingStatus} />
                            <span className="font-semibold text-foreground">
                              {count}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : null}

                    <section className="space-y-2">
                      <h3 className="flex items-center gap-1.5 text-sm font-semibold text-primary">
                        <Building2 className="size-4 text-olive" />
                        Turfs ({data.ownerStats.turfCount})
                      </h3>
                      {data.ownerStats.turfs.length === 0 ? (
                        <p className="rounded-xl border border-border bg-muted/30 p-3 text-xs text-muted-foreground">
                          No turfs listed yet.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {data.ownerStats.turfs.map((t) => (
                            <div
                              key={t.id}
                              className="flex flex-col gap-2 rounded-xl border border-border bg-card p-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                                  {t.thumbUrl ? (
                                    <Image
                                      src={t.thumbUrl}
                                      alt={t.name}
                                      fill
                                      sizes="56px"
                                      className="object-cover"
                                    />
                                  ) : (
                                    <div className="flex h-full w-full items-center justify-center bg-secondary text-[10px] font-semibold text-primary">
                                      No photo
                                    </div>
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <p className="truncate font-semibold text-foreground">
                                    {t.name}
                                  </p>
                                  <p className="truncate text-muted-foreground">
                                    {SPORT_TYPE_LABELS[
                                      t.sportType as SportType
                                    ] ?? t.sportType}{" "}
                                    · {t.area} · {formatTaka(t.pricePerHour)}/hr
                                  </p>
                                </div>
                              </div>
                              <div className="flex shrink-0 items-center gap-2">
                                <span className="text-muted-foreground">
                                  {t.bookingsCount}{" "}
                                  {t.bookingsCount === 1
                                    ? "booking"
                                    : "bookings"}
                                </span>
                                <StatusBadge status={t.status} />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </section>
                  </div>
                ) : null}

                {/* ADMIN stats (real profile counts only) */}
                {data.adminStats ? (
                  <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
                    <h3 className="flex items-center gap-1.5 text-sm font-semibold text-primary">
                      <Shield className="size-4 text-olive" />
                      Account Records
                    </h3>
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div className="rounded-xl bg-muted/40 p-3">
                        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                          Turfs
                        </p>
                        <p className="mt-1 font-serif text-lg font-semibold text-primary">
                          {data.adminStats.turfsCount}
                        </p>
                      </div>
                      <div className="rounded-xl bg-muted/40 p-3">
                        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                          Bookings
                        </p>
                        <p className="mt-1 font-serif text-lg font-semibold text-primary">
                          {data.adminStats.bookingsCount}
                        </p>
                      </div>
                      <div className="rounded-xl bg-muted/40 p-3">
                        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                          Reviews
                        </p>
                        <p className="mt-1 font-serif text-lg font-semibold text-primary">
                          {data.adminStats.reviewsCount}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : null}
              </>
            ) : null}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
