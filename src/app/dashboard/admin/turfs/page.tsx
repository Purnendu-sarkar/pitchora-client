"use client";

import {
  Ban,
  CheckCircle2,
  Eye,
  Loader2,
  RotateCcw,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AdminTurfDetailsDialog } from "@/components/admin/admin-turf-details-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { Textarea } from "@/components/ui/textarea";
import { useAdminTurfs, useModerateTurf } from "@/hooks/use-turfs";
import { formatDate, formatTaka } from "@/lib/format";
import { SPORT_TYPE_LABELS, type Turf, type TurfStatus } from "@/types/turf";

type StatusFilter = "ALL" | TurfStatus;

const ADMIN_TABS: Array<{ value: StatusFilter; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "SUSPENDED", label: "Suspended" },
];

function AdminTurfsSkeleton() {
  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-4">
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="flex items-center justify-between gap-4 py-2">
          <div className="space-y-2">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-3 w-32" />
          </div>
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export default function AdminTurfsPage() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  const [detailTarget, setDetailTarget] = useState<Turf | null>(null);
  const [rejectTarget, setRejectTarget] = useState<Turf | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectionError, setRejectionError] = useState<string | null>(null);
  const [suspendTarget, setSuspendTarget] = useState<Turf | null>(null);

  useEffect(() => {
    const trimmed = searchInput.trim();
    const timer = setTimeout(() => {
      setDebouncedSearch(trimmed);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isPending, isError, error, refetch, isFetching } =
    useAdminTurfs({
      status: statusFilter === "ALL" ? undefined : statusFilter,
      search: debouncedSearch || undefined,
      page,
      limit: 10,
    });

  const moderateMutation = useModerateTurf();

  const turfs = data?.data ?? [];
  const meta = data?.meta;

  const handleApprove = (turf: Turf) => {
    moderateMutation.mutate(
      { id: turf.id, payload: { status: "APPROVED" } },
      {
        onSuccess: (result) => {
          setDetailTarget(null);
          toast.success(result.message);
        },
        onError: (err) => {
          toast.error(
            err instanceof Error ? err.message : "Could not approve turf.",
          );
        },
      },
    );
  };

  const openRejectDialog = (turf: Turf) => {
    setRejectTarget(turf);
    setRejectionReason(turf.rejectionReason ?? "");
    setRejectionError(null);
  };

  const handleRejectSubmit = () => {
    if (!rejectTarget) return;
    const trimmed = rejectionReason.trim();
    if (trimmed.length < 5) {
      setRejectionError("Rejection reason must be at least 5 characters.");
      return;
    }

    moderateMutation.mutate(
      {
        id: rejectTarget.id,
        payload: { status: "REJECTED", rejectionReason: trimmed },
      },
      {
        onSuccess: (result) => {
          setRejectTarget(null);
          setDetailTarget(null);
          setRejectionReason("");
          toast.success(result.message);
        },
        onError: (err) => {
          const message =
            err instanceof Error ? err.message : "Could not reject turf.";
          setRejectionError(message);
          toast.error(message);
        },
      },
    );
  };

  const handleSuspendConfirm = () => {
    if (!suspendTarget) return;

    moderateMutation.mutate(
      { id: suspendTarget.id, payload: { status: "SUSPENDED" } },
      {
        onSuccess: (result) => {
          setSuspendTarget(null);
          setDetailTarget(null);
          toast.success(result.message);
        },
        onError: (err) => {
          toast.error(
            err instanceof Error ? err.message : "Could not suspend turf.",
          );
        },
      },
    );
  };

  const hasFilters = statusFilter !== "ALL" || Boolean(debouncedSearch);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Moderation"
        title="Turf Approvals"
        description="Review submitted turfs, approve public listings, reject with feedback, or suspend venues."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          value={statusFilter}
          onValueChange={(value) => {
            setStatusFilter(value as StatusFilter);
            setPage(1);
          }}
        >
          <TabsList className="flex-wrap h-auto">
            {ADMIN_TABS.map((tab) => (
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
            placeholder="Search turf, area, owner..."
            aria-label="Search admin turfs"
            className="h-9 bg-card pl-9"
          />
        </div>
      </div>

      {isPending ? (
        <AdminTurfsSkeleton />
      ) : isError ? (
        <ErrorState
          title="Could not load turfs"
          message={
            error instanceof Error ? error.message : "Failed to load turfs."
          }
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      ) : turfs.length === 0 ? (
        <EmptyState
          icon={<ShieldCheck className="size-5" />}
          title="No turfs match this view"
          description={
            hasFilters
              ? "Try clearing the search query or switching to All."
              : "No turfs have been submitted yet."
          }
          action={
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
                <RotateCcw className="size-3.5" />
                Reset filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-4">
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-[0_6px_24px_-16px_rgba(20,54,43,0.14)] lg:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Turf</TableHead>
                  <TableHead>Owner</TableHead>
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
                      <div className="space-y-0.5">
                        <button
                          type="button"
                          onClick={() => setDetailTarget(turf)}
                          className="text-left font-medium text-foreground hover:text-primary hover:underline"
                        >
                          {turf.name}
                        </button>
                        <p className="text-xs text-muted-foreground">
                          {SPORT_TYPE_LABELS[turf.sportType]}
                        </p>
                        {turf.status === "REJECTED" && turf.rejectionReason ? (
                          <p className="text-xs text-destructive">
                            Reason: {turf.rejectionReason}
                          </p>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell>{turf.owner.name}</TableCell>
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
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          onClick={() => setDetailTarget(turf)}
                          className="rounded-xl"
                        >
                          <Eye className="size-3" />
                          View details
                        </Button>
                        {turf.status !== "APPROVED" ? (
                          <Button
                            type="button"
                            variant="outline"
                            size="xs"
                            disabled={moderateMutation.isPending}
                            onClick={() => handleApprove(turf)}
                            className="rounded-xl border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 hover:text-emerald-900"
                          >
                            <CheckCircle2 className="size-3" />
                            Approve
                          </Button>
                        ) : null}
                        {turf.status !== "REJECTED" ? (
                          <Button
                            type="button"
                            variant="outline"
                            size="xs"
                            disabled={moderateMutation.isPending}
                            onClick={() => openRejectDialog(turf)}
                            className="rounded-xl border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100 hover:text-rose-900"
                          >
                            <XCircle className="size-3" />
                            Reject
                          </Button>
                        ) : null}
                        {turf.status !== "SUSPENDED" ? (
                          <Button
                            type="button"
                            variant="destructive"
                            size="xs"
                            disabled={moderateMutation.isPending}
                            onClick={() => setSuspendTarget(turf)}
                            className="rounded-xl"
                          >
                            <Ban className="size-3" />
                            Suspend
                          </Button>
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile/tablet cards */}
          <div className="grid grid-cols-1 gap-3 lg:hidden">
            {turfs.map((turf) => (
              <Card
                key={turf.id}
                className="rounded-2xl border border-border bg-card shadow-[0_6px_22px_-16px_rgba(20,54,43,0.14)]"
              >
                <CardContent className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <p className="font-semibold text-foreground">
                        {turf.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {SPORT_TYPE_LABELS[turf.sportType]} · {turf.area} ·{" "}
                        {formatTaka(turf.pricePerHour)}/hr
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Owner: {turf.owner.name} · {formatDate(turf.createdAt)}
                      </p>
                    </div>
                    <StatusBadge status={turf.status} />
                  </div>

                  {turf.status === "REJECTED" && turf.rejectionReason ? (
                    <p className="rounded-md border border-destructive/25 bg-destructive/10 px-2.5 py-1.5 text-xs text-destructive">
                      {turf.rejectionReason}
                    </p>
                  ) : null}

                  <div className="flex flex-wrap gap-2 border-t border-border/70 pt-3">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setDetailTarget(turf)}
                      className="flex-1 gap-1.5 rounded-xl"
                    >
                      <Eye className="size-3.5" />
                      View details
                    </Button>
                    {turf.status !== "APPROVED" ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={moderateMutation.isPending}
                        onClick={() => handleApprove(turf)}
                        className="flex-1 gap-1.5 rounded-xl border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 hover:text-emerald-900"
                      >
                        <CheckCircle2 className="size-3.5" />
                        Approve
                      </Button>
                    ) : null}
                    {turf.status !== "REJECTED" ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={moderateMutation.isPending}
                        onClick={() => openRejectDialog(turf)}
                        className="flex-1 gap-1.5 rounded-xl border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100 hover:text-rose-900"
                      >
                        <XCircle className="size-3.5" />
                        Reject
                      </Button>
                    ) : null}
                    {turf.status !== "SUSPENDED" ? (
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        disabled={moderateMutation.isPending}
                        onClick={() => setSuspendTarget(turf)}
                        className="flex-1 gap-1.5 rounded-xl"
                      >
                        <Ban className="size-3.5" />
                        Suspend
                      </Button>
                    ) : null}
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

      {/* Reject dialog requiring min 5 char reason */}
      <Dialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open && !moderateMutation.isPending) {
            setRejectTarget(null);
            setRejectionError(null);
          }
        }}
      >
        <DialogContent showCloseButton={!moderateMutation.isPending}>
          <DialogHeader>
            <DialogTitle>Reject turf submission</DialogTitle>
            <DialogDescription>
              Provide a clear reason so{" "}
              <span className="font-medium text-foreground">
                {rejectTarget?.name}
              </span>{" "}
              can be corrected and resubmitted.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <Label htmlFor="rejection-reason">Rejection reason</Label>
            <Textarea
              id="rejection-reason"
              rows={3}
              value={rejectionReason}
              onChange={(e) => {
                setRejectionReason(e.target.value);
                if (rejectionError) setRejectionError(null);
              }}
              placeholder="Minimum 5 characters explaining what needs fixing..."
              aria-invalid={Boolean(rejectionError)}
              disabled={moderateMutation.isPending}
            />
            {rejectionError ? (
              <p role="alert" className="text-xs text-destructive">
                {rejectionError}
              </p>
            ) : null}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={moderateMutation.isPending}
              onClick={() => setRejectTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={moderateMutation.isPending}
              onClick={handleRejectSubmit}
            >
              {moderateMutation.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Rejecting...
                </>
              ) : (
                "Reject turf"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(suspendTarget)}
        onOpenChange={(open) => {
          if (!open) setSuspendTarget(null);
        }}
        title="Suspend turf?"
        description={
          suspendTarget
            ? `"${suspendTarget.name}" will be hidden from public search and cannot be edited by its owner until reactivated.`
            : ""
        }
        confirmLabel="Suspend turf"
        isPending={moderateMutation.isPending}
        onConfirm={handleSuspendConfirm}
      />
      <AdminTurfDetailsDialog
        turf={detailTarget}
        isModerating={moderateMutation.isPending}
        onOpenChange={(open) => {
          if (!open && !moderateMutation.isPending) setDetailTarget(null);
        }}
        onApprove={handleApprove}
        onReject={(turf) => {
          setDetailTarget(null);
          openRejectDialog(turf);
        }}
        onSuspend={(turf) => {
          setDetailTarget(null);
          setSuspendTarget(turf);
        }}
      />
    </div>
  );
}
