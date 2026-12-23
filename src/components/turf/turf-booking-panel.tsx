"use client";

import { Clock, Info, Loader2, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ErrorState } from "@/components/shared/error-state";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { useCreateBooking, useTurfAvailability } from "@/hooks/use-bookings";
import { ApiError } from "@/lib/api-client";
import {
  formatHourRange,
  formatSlotRange,
  formatTaka,
  getNextDhakaDates,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Turf } from "@/types/turf";

export function TurfBookingPanel({ turf }: { turf: Turf }) {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const dayOptions = useMemo(() => getNextDhakaDates(14), []);
  const [selectedDate, setSelectedDate] = useState(
    () => dayOptions[0]?.dateStr ?? "",
  );
  const [selectedHour, setSelectedHour] = useState<number | null>(null);
  const [teamName, setTeamName] = useState("");

  const {
    data: availability,
    isPending: availLoading,
    isError: availError,
    error: availErrObj,
    refetch,
    isFetching: availFetching,
  } = useTurfAvailability(turf.slug, selectedDate);

  const createMutation = useCreateBooking(turf.slug);

  const activeDay = dayOptions.find((d) => d.dateStr === selectedDate);
  const slots = availability?.slots ?? [];
  const selectedSlot = slots.find(
    (s) => s.startHour === selectedHour && s.status === "AVAILABLE",
  );

  const handleDateSelect = (dateStr: string) => {
    setSelectedDate(dateStr);
    setSelectedHour(null);
  };

  const handleRequestBooking = () => {
    if (selectedSlot === undefined) return;

    createMutation.mutate(
      {
        turfSlug: turf.slug,
        bookingDate: selectedDate,
        startHour: selectedSlot.startHour,
        ...(teamName.trim() ? { teamName: teamName.trim() } : {}),
      },
      {
        onSuccess: (result) => {
          toast.success(result.message);
          router.push("/dashboard/player/bookings");
        },
        onError: (err) => {
          const message =
            err instanceof Error
              ? err.message
              : "Could not submit booking request.";
          toast.error(message);
          if (err instanceof ApiError && err.status === 409) {
            setSelectedHour(null);
            void refetch();
          }
        },
      },
    );
  };

  return (
    <Card className="sticky top-20 rounded-2xl border border-border bg-card shadow-[0_12px_36px_-18px_rgba(20,54,43,0.18)]">
      <CardHeader className="space-y-1.5 bg-cream/70 pb-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Hourly rate
        </p>
        <div>
          <span className="font-serif text-3xl font-semibold text-primary">
            {formatTaka(turf.pricePerHour)}
          </span>
          <span className="text-sm text-muted-foreground"> / hour</span>
        </div>
        <CardDescription className="flex items-center gap-1.5 text-xs">
          <Clock className="size-3.5 text-olive" />
          Open {formatHourRange(turf.openingHour, turf.closingHour)} (Dhaka)
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5 pt-5">
        <Separator />

        {/* Date chips (next 14 days in Asia/Dhaka) */}
        <div className="space-y-2">
          <Label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Select date
          </Label>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {dayOptions.map((day) => {
              const isSelected = day.dateStr === selectedDate;
              return (
                <button
                  key={day.dateStr}
                  type="button"
                  onClick={() => handleDateSelect(day.dateStr)}
                  className={cn(
                    "flex shrink-0 flex-col items-center rounded-xl border px-3 py-1.5 text-center transition-colors",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-foreground hover:bg-secondary",
                  )}
                >
                  <span className="text-[11px] font-medium opacity-85">
                    {day.dayLabel}
                  </span>
                  <span className="text-xs font-semibold">{day.dateLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Slot grid */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Choose a time
            </span>
            <span className="text-muted-foreground">
              {availFetching && !availLoading ? "Refreshing..." : "1 hr each"}
            </span>
          </div>

          {availLoading ? (
            <div className="grid grid-cols-2 gap-2">
              {Array.from({ length: 8 }).map((_, idx) => (
                <Skeleton key={idx} className="h-9 w-full rounded-xl" />
              ))}
            </div>
          ) : availError ? (
            <ErrorState
              title="Could not load slots"
              message={
                availErrObj instanceof Error
                  ? availErrObj.message
                  : "Failed to check availability."
              }
              onRetry={() => void refetch()}
              isRetrying={availFetching}
            />
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {slots.map((slot) => {
                const isAvailable = slot.status === "AVAILABLE";
                const isSelected =
                  isAvailable && slot.startHour === selectedHour;
                const label = formatSlotRange(slot.startHour, slot.endHour);

                return (
                  <button
                    key={slot.startHour}
                    type="button"
                    disabled={!isAvailable}
                    onClick={() => setSelectedHour(slot.startHour)}
                    title={
                      slot.status === "BOOKED"
                        ? "Already booked"
                        : slot.status === "PAST"
                          ? "Slot time passed"
                          : `Available for ${formatTaka(slot.pricePerHour)}`
                    }
                    className={cn(
                      "rounded-xl border px-2.5 py-2 text-xs font-medium transition-colors",
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground"
                        : isAvailable
                          ? "border-olive/40 bg-secondary/60 text-foreground hover:border-primary hover:bg-secondary"
                          : "cursor-not-allowed border-border bg-muted text-muted-foreground opacity-55",
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm border border-olive/50 bg-secondary" />
              Available
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-primary" />
              Selected
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm border border-border bg-muted" />
              Booked / Past
            </span>
          </div>
        </div>

        {/* Summary & CTA */}
        {selectedSlot ? (
          <div className="space-y-1 rounded-xl border border-border bg-cream p-3.5 text-xs">
            <div className="flex items-center justify-between font-semibold text-foreground">
              <span>
                {activeDay?.dateLabel} ·{" "}
                {formatSlotRange(
                  selectedSlot.startHour,
                  selectedSlot.endHour,
                )}
              </span>
              <span className="font-bold text-primary">
                {formatTaka(selectedSlot.pricePerHour)}
              </span>
            </div>
            <p className="text-muted-foreground">
              Owner approves first; payment opens for 30 minutes once approved.
            </p>
          </div>
        ) : null}

        {authLoading ? (
          <Skeleton className="h-11 w-full rounded-xl" />
        ) : !user ? (
          <div className="space-y-2.5">
            <Link
              href={`/login?next=${encodeURIComponent(`/turfs/${turf.slug}`)}`}
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-11 w-full rounded-xl bg-lime font-semibold text-lime-foreground hover:bg-lime/90",
              )}
            >
              Log in to book
            </Link>
            <p className="text-center text-xs text-muted-foreground">
              Sign in as a player to request your selected slot.
            </p>
          </div>
        ) : user.role !== "PLAYER" ? (
          <div className="flex items-start gap-2 rounded-xl border border-border bg-cream p-3 text-xs text-muted-foreground">
            <Info className="mt-0.5 size-4 shrink-0 text-olive" />
            <span>
              You are signed in as {user.role.toLowerCase().replace("_", " ")}.
              Switch to a player account to request slot bookings.
            </span>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="booking-team-name" className="text-xs">
                Team name (optional)
              </Label>
              <Input
                id="booking-team-name"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                maxLength={80}
                placeholder="e.g. Dhaka Strikers"
                disabled={createMutation.isPending}
                className="h-9 rounded-xl bg-background"
              />
            </div>

            <Button
              type="button"
              size="lg"
              disabled={!selectedSlot || createMutation.isPending}
              onClick={handleRequestBooking}
              className="h-11 w-full rounded-xl bg-lime font-semibold text-lime-foreground hover:bg-lime/90"
            >
              {createMutation.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Requesting slot...
                </>
              ) : selectedSlot ? (
                "Request booking"
              ) : (
                "Select an available slot"
              )}
            </Button>
          </div>
        )}

        <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
          <ShieldCheck className="size-3.5 text-olive" />
          Database-locked slots · Server-verified checkout
        </p>
      </CardContent>
    </Card>
  );
}
