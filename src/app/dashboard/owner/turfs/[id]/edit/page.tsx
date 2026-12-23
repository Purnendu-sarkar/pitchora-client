"use client";

import { AlertCircle, AlertTriangle, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { TurfForm } from "@/components/turf/turf-form";
import { TurfImageManager } from "@/components/turf/turf-image-manager";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useMyTurf, useUpdateTurf } from "@/hooks/use-turfs";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import type { CreateTurfPayload } from "@/types/turf";

export default function EditTurfPage() {
  const params = useParams<{ id: string }>();
  const turfId = params.id;
  const router = useRouter();

  const { data: turf, isPending, isError, error, refetch, isFetching } =
    useMyTurf(turfId);
  const updateMutation = useUpdateTurf(turfId);

  if (isPending) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <LoadingState rows={6} />
      </div>
    );
  }

  if (isError) {
    if (error instanceof ApiError && error.status === 404) {
      return (
        <div className="mx-auto max-w-3xl">
          <EmptyState
            title="Turf not found"
            description="This turf does not exist or belongs to another owner."
            action={
              <Link
                href="/dashboard/owner/turfs"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                )}
              >
                Back to My Turfs
              </Link>
            }
          />
        </div>
      );
    }

    return (
      <div className="mx-auto max-w-3xl">
        <ErrorState
          title="Could not load turf"
          message={
            error instanceof Error ? error.message : "Failed to fetch turf."
          }
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      </div>
    );
  }

  if (!turf) {
    return null;
  }

  const isSuspended = turf.status === "SUSPENDED";

  const handleSubmit = (payload: CreateTurfPayload) => {
    updateMutation.mutate(payload, {
      onSuccess: () => {
        toast.success("Turf updated and queued for approval");
        router.push("/dashboard/owner/turfs");
      },
      onError: (err) => {
        toast.error(
          err instanceof Error ? err.message : "Could not update turf.",
        );
      },
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/dashboard/owner/turfs"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to My Turfs
      </Link>

      <PageHeader
        eyebrow="Edit Listing"
        title={turf.name}
        description="Update turf details, pricing, hours, or photos."
        action={<StatusBadge status={turf.status} />}
      />

      {turf.status === "APPROVED" ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-700" />
          <span>
            Saving changes will send this turf back for admin approval and hide
            it from the public listing until approved.
          </span>
        </div>
      ) : null}

      {turf.status === "REJECTED" && turf.rejectionReason ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-medium">Previous rejection reason</p>
            <p>{turf.rejectionReason}</p>
          </div>
        </div>
      ) : null}

      {isSuspended ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>
            Suspended turfs cannot be edited. Please contact an admin.
          </span>
        </div>
      ) : null}

      <Card className="border border-border shadow-none">
        <CardContent className="p-6">
          <TurfForm
            initialData={turf}
            submitLabel="Save changes"
            isSubmitting={updateMutation.isPending}
            disabled={isSuspended}
            serverError={updateMutation.error}
            onSubmit={handleSubmit}
          />
        </CardContent>
      </Card>

      <TurfImageManager turf={turf} />
    </div>
  );
}
