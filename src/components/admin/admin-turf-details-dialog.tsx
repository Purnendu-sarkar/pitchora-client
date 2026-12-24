"use client";

import {
  Ban,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Star,
  User as UserIcon,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { StatusBadge } from "@/components/shared/status-badge";
import { TurfPlaceholder } from "@/components/turf/turf-placeholder";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDate, formatHourRange, formatTaka } from "@/lib/format";
import { cn } from "@/lib/utils";
import { SPORT_TYPE_LABELS, type Turf } from "@/types/turf";

interface AdminTurfDetailsDialogProps {
  turf: Turf | null;
  isModerating: boolean;
  onOpenChange: (open: boolean) => void;
  onApprove: (turf: Turf) => void;
  onReject: (turf: Turf) => void;
  onSuspend: (turf: Turf) => void;
}

function TurfDetailsBody({
  turf,
  isModerating,
  onApprove,
  onReject,
  onSuspend,
}: {
  turf: Turf;
  isModerating: boolean;
  onApprove: (turf: Turf) => void;
  onReject: (turf: Turf) => void;
  onSuspend: (turf: Turf) => void;
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const activeImage = turf.images[selectedIndex] ?? turf.images[0] ?? null;

  return (
    <>
      <DialogHeader>
        <div className="flex flex-wrap items-center gap-2 pr-6">
          <Badge className="rounded-full border-0 bg-lime px-2.5 py-0.5 text-[11px] font-semibold text-lime-foreground">
            {SPORT_TYPE_LABELS[turf.sportType]}
          </Badge>
          <StatusBadge status={turf.status} />
        </div>
        <DialogTitle className="font-serif text-2xl text-primary">
          {turf.name}
        </DialogTitle>
        <DialogDescription>
          Submitted {formatDate(turf.createdAt)} ·{" "}
          {formatTaka(turf.pricePerHour)}/hr
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-5 pt-2">
        {/* Photo gallery */}
        <div className="space-y-2.5">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border bg-muted">
            {activeImage ? (
              <Image
                src={activeImage.url}
                alt={turf.name}
                fill
                sizes="(max-width: 768px) 100vw, 640px"
                className="object-cover"
              />
            ) : (
              <TurfPlaceholder name={turf.name} sportType={turf.sportType} />
            )}
          </div>

          {turf.images.length > 1 ? (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {turf.images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className={cn(
                    "relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border transition-all",
                    idx === selectedIndex
                      ? "border-primary ring-2 ring-primary/30"
                      : "border-border opacity-75 hover:opacity-100",
                  )}
                >
                  <Image
                    src={img.url}
                    alt={`${turf.name} photo ${idx + 1}`}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Owner & location meta */}
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-cream/70 p-4 text-xs sm:grid-cols-2">
          <div className="space-y-1.5">
            <p className="font-semibold uppercase tracking-wider text-muted-foreground">
              Owner
            </p>
            <p className="flex items-center gap-1.5 text-sm font-medium text-foreground">
              <UserIcon className="size-3.5 text-olive" />
              {turf.owner.name}
            </p>
            {turf.owner.email ? (
              <p className="flex items-center gap-1.5 text-muted-foreground">
                <Mail className="size-3.5" />
                {turf.owner.email}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <p className="font-semibold uppercase tracking-wider text-muted-foreground">
              Venue Info
            </p>
            <p className="flex items-start gap-1.5 text-foreground">
              <MapPin className="mt-0.5 size-3.5 shrink-0 text-olive" />
              <span>
                {turf.address}, {turf.area}, {turf.city}
              </span>
            </p>
            <p className="flex items-center gap-1.5 text-muted-foreground">
              <Clock className="size-3.5 text-olive" />
              {formatHourRange(turf.openingHour, turf.closingHour)}
            </p>
          </div>
        </div>

        {/* Counts */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {typeof turf.bookingCount === "number" ? (
            <span className="rounded-xl border border-border bg-card px-3 py-1.5 font-medium text-foreground">
              Bookings: <strong>{turf.bookingCount}</strong>
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1 rounded-xl border border-border bg-card px-3 py-1.5 font-medium text-foreground">
            <Star className="size-3.5 fill-amber-400 text-amber-500" />
            {turf.avgRating !== null
              ? `${turf.avgRating.toFixed(1)} (${turf.reviewCount} reviews)`
              : `No reviews (${turf.reviewCount})`}
          </span>
          <span className="rounded-xl border border-border bg-card px-3 py-1.5 font-medium text-foreground">
            Photos: <strong>{turf.images.length}</strong>
          </span>
        </div>

        {/* Description & facilities */}
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Description
          </p>
          <p className="text-sm leading-relaxed text-foreground/90">
            {turf.description}
          </p>
        </div>

        {turf.amenities.length > 0 ? (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Facilities
            </p>
            <div className="flex flex-wrap gap-1.5">
              {turf.amenities.map((amenity) => (
                <Badge key={amenity} variant="secondary" className="text-xs">
                  {amenity}
                </Badge>
              ))}
            </div>
          </div>
        ) : null}

        {turf.status === "REJECTED" && turf.rejectionReason ? (
          <div className="rounded-xl border border-destructive/25 bg-destructive/10 p-3 text-xs text-destructive">
            <strong>Rejection reason:</strong> {turf.rejectionReason}
          </div>
        ) : null}
      </div>

      <DialogFooter className="gap-2 pt-3">
        {turf.status !== "APPROVED" ? (
          <Button
            type="button"
            variant="outline"
            disabled={isModerating}
            onClick={() => onApprove(turf)}
            className="gap-1.5 rounded-xl border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 hover:text-emerald-900"
          >
            <CheckCircle2 className="size-4" />
            Approve
          </Button>
        ) : null}
        {turf.status !== "REJECTED" ? (
          <Button
            type="button"
            variant="outline"
            disabled={isModerating}
            onClick={() => onReject(turf)}
            className="gap-1.5 rounded-xl border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100 hover:text-rose-900"
          >
            <XCircle className="size-4" />
            Reject
          </Button>
        ) : null}
        {turf.status !== "SUSPENDED" ? (
          <Button
            type="button"
            variant="destructive"
            disabled={isModerating}
            onClick={() => onSuspend(turf)}
            className="gap-1.5 rounded-xl"
          >
            <Ban className="size-4" />
            Suspend
          </Button>
        ) : null}
      </DialogFooter>
    </>
  );
}

export function AdminTurfDetailsDialog({
  turf,
  isModerating,
  onOpenChange,
  onApprove,
  onReject,
  onSuspend,
}: AdminTurfDetailsDialogProps) {
  return (
    <Dialog open={Boolean(turf)} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        {turf ? (
          <TurfDetailsBody
            key={turf.id}
            turf={turf}
            isModerating={isModerating}
            onApprove={onApprove}
            onReject={onReject}
            onSuspend={onSuspend}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
