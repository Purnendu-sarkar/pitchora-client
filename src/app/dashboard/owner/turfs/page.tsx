"use client";

import { AlertCircle, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { StatusBadge } from "@/components/shared/status-badge";
import { TurfPlaceholder } from "@/components/turf/turf-placeholder";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDeleteTurf, useMyTurfs } from "@/hooks/use-turfs";
import { formatDate, formatTaka } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Turf, TurfStatus } from "@/types/turf";

type StatusFilter = "ALL" | TurfStatus;

const STATUS_TABS: Array<{ value: StatusFilter; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "SUSPENDED", label: "Suspended" },
];

function OwnerTurfsSkeleton() {
  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-[0_6px_22px_-16px_rgba(20,54,43,0.14)]">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="flex items-center gap-4 py-2">
          <Skeleton className="h-12 w-16 rounded-md" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-3 w-32" />
          </div>
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export default function OwnerTurfsPage() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<Turf | null>(null);

  const { data, isPending, isError, error, refetch, isFetching } = useMyTurfs({
    status: statusFilter === "ALL" ? undefined : statusFilter,
    page,
    limit: 10,
  });

  const deleteMutation = useDeleteTurf();

  const turfs = data?.data ?? [];
  const meta = data?.meta;

  const handleStatusChange = (value: string) => {
    setStatusFilter(value as StatusFilter);
    setPage(1);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;

    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        setDeleteTarget(null);
        toast.success(`"${deleteTarget.name}" deleted`);
      },
      onError: (err) => {
        setDeleteTarget(null);
        toast.error(
          err instanceof Error ? err.message : "Could not delete turf.",
        );
      },
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Owner Workspace"
        title="My Turfs"
        description="Manage your venues, monitor approval status, and update pricing or photos."
        action={
          <Link
            href="/dashboard/owner/turfs/new"
            className={cn(
              buttonVariants({ size: "sm" }),
              "h-9 gap-1.5 px-4 font-semibold",
            )}
          >
            <Plus className="size-4" />
            Add new turf
          </Link>
        }
      />

      <Tabs value={statusFilter} onValueChange={handleStatusChange}>
        <TabsList className="flex-wrap h-auto">
          {STATUS_TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {isPending ? (
        <OwnerTurfsSkeleton />
      ) : isError ? (
        <ErrorState
          title="Could not load your turfs"
          message={
            error instanceof Error ? error.message : "Failed to fetch turfs."
          }
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      ) : turfs.length === 0 ? (
        <EmptyState
          icon={<MapPin className="size-5" />}
          title={
            statusFilter === "ALL"
              ? "You haven't listed any turfs yet"
              : `No ${statusFilter.toLowerCase()} turfs`
          }
          description={
            statusFilter === "ALL"
              ? "Create your first venue listing to submit it for admin approval."
              : "Switch tabs or clear the filter to view your other listings."
          }
          action={
            statusFilter === "ALL" ? (
              <Link
                href="/dashboard/owner/turfs/new"
                className={cn(buttonVariants({ size: "sm" }), "gap-1.5")}
              >
                <Plus className="size-4" />
                Create your first turf
              </Link>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleStatusChange("ALL")}
              >
                Show all turfs
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-[0_6px_24px_-16px_rgba(20,54,43,0.14)] md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Turf</TableHead>
                  <TableHead>Area</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {turfs.map((turf) => (
                  <TableRow key={turf.id}>
                    <TableCell className="whitespace-normal">
                      <div className="flex items-start gap-3">
                        <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                          {turf.images[0] ? (
                            <Image
                              src={turf.images[0].url}
                              alt={turf.name}
                              fill
                              sizes="64px"
                              className="object-cover"
                            />
                          ) : (
                            <TurfPlaceholder
                              name={turf.name}
                              sportType={turf.sportType}
                              compact
                            />
                          )}
                        </div>
                        <div className="min-w-0 space-y-1">
                          <p className="font-medium text-foreground">
                            {turf.name}
                          </p>
                          {turf.status === "REJECTED" && turf.rejectionReason ? (
                            <p className="flex items-start gap-1 text-xs text-destructive">
                              <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                              <span>{turf.rejectionReason}</span>
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{turf.area}</TableCell>
                    <TableCell className="font-medium">
                      {formatTaka(turf.pricePerHour)}/hr
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={turf.status} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(turf.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/dashboard/owner/turfs/${turf.id}/edit`}
                          className={cn(
                            buttonVariants({ variant: "outline", size: "xs" }),
                            "gap-1",
                          )}
                        >
                          <Pencil className="size-3" />
                          Edit
                        </Link>
                        <Button
                          type="button"
                          variant="destructive"
                          size="xs"
                          onClick={() => setDeleteTarget(turf)}
                        >
                          <Trash2 className="size-3" />
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile cards */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {turfs.map((turf) => (
              <Card
                key={turf.id}
                className="rounded-2xl border border-border bg-card shadow-[0_6px_22px_-16px_rgba(20,54,43,0.14)]"
              >
                <CardContent className="space-y-3 p-4">
                  <div className="flex items-start gap-3">
                    <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                      {turf.images[0] ? (
                        <Image
                          src={turf.images[0].url}
                          alt={turf.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      ) : (
                        <TurfPlaceholder
                          name={turf.name}
                          sportType={turf.sportType}
                          compact
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-foreground">
                          {turf.name}
                        </p>
                        <StatusBadge status={turf.status} />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {turf.area} · {formatTaka(turf.pricePerHour)}/hr
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Created {formatDate(turf.createdAt)}
                      </p>
                    </div>
                  </div>

                  {turf.status === "REJECTED" && turf.rejectionReason ? (
                    <p className="rounded-md border border-destructive/25 bg-destructive/10 px-2.5 py-1.5 text-xs text-destructive">
                      {turf.rejectionReason}
                    </p>
                  ) : null}

                  <div className="flex items-center gap-2 border-t border-border pt-3">
                    <Link
                      href={`/dashboard/owner/turfs/${turf.id}/edit`}
                      className={cn(
                        buttonVariants({ variant: "outline", size: "sm" }),
                        "flex-1 gap-1.5",
                      )}
                    >
                      <Pencil className="size-3.5" />
                      Edit
                    </Link>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => setDeleteTarget(turf)}
                      className="flex-1 gap-1.5"
                    >
                      <Trash2 className="size-3.5" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {meta ? (
            <PaginationControls meta={meta} onPageChange={setPage} />
          ) : null}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete turf listing?"
        description={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.name}"? Turfs with existing bookings cannot be deleted.`
            : ""
        }
        confirmLabel="Delete turf"
        isPending={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
