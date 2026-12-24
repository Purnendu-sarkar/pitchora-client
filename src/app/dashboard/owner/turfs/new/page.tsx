"use client";

import { useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { TurfForm } from "@/components/turf/turf-form";
import { TurfPendingImagePicker } from "@/components/turf/turf-pending-image-picker";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCreateTurf } from "@/hooks/use-turfs";
import { queryKeys } from "@/lib/query-keys";
import { turfApi } from "@/lib/turf-api";
import { cn } from "@/lib/utils";
import type { CreateTurfPayload } from "@/types/turf";

export default function NewTurfPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const createMutation = useCreateTurf();
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [partialFailure, setPartialFailure] = useState<{
    turfId: string;
    fileNames: string[];
    message: string;
  } | null>(null);

  const handleSubmit = async (payload: CreateTurfPayload) => {
    setPartialFailure(null);

    let createdTurf;
    try {
      createdTurf = await createMutation.mutateAsync(payload);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not create turf.",
      );
      return;
    }

    if (pendingFiles.length === 0) {
      toast.success("Turf submitted for admin approval");
      router.push("/dashboard/owner/turfs");
      return;
    }

    setIsUploadingImages(true);
    try {
      await turfApi.uploadTurfImages(createdTurf.id, pendingFiles);
      await queryClient.invalidateQueries({ queryKey: queryKeys.turfs.all });
      toast.success("Turf & photos submitted for admin approval");
      router.push("/dashboard/owner/turfs");
    } catch (uploadError) {
      const msg =
        uploadError instanceof Error
          ? uploadError.message
          : "Photo upload failed.";
      setPartialFailure({
        turfId: createdTurf.id,
        fileNames: pendingFiles.map((f) => f.name),
        message: msg,
      });
      toast.warning(
        "Turf created, but image upload failed. Retry from Edit Turf.",
      );
    } finally {
      setIsUploadingImages(false);
    }
  };

  const isBusy = createMutation.isPending || isUploadingImages;
  const submittingLabel = isUploadingImages
    ? `Uploading ${pendingFiles.length} photo${pendingFiles.length === 1 ? "" : "s"}...`
    : "Creating turf...";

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
        eyebrow="New Listing"
        title="Add a turf"
        description="New listings start in Pending status and go live after admin review."
      />

      {partialFailure ? (
        <div
          role="alert"
          className="space-y-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-700" />
            <div className="space-y-1">
              <p className="font-semibold">
                Turf created, but photo upload failed
              </p>
              <p className="text-xs text-amber-900">
                {partialFailure.message} (Selected:{" "}
                {partialFailure.fileNames.join(", ")})
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/dashboard/owner/turfs/${partialFailure.turfId}/edit`}
              className={cn(
                buttonVariants({ size: "sm" }),
                "gap-1.5 rounded-xl bg-primary text-primary-foreground",
              )}
            >
              Retry photo upload in Edit
              <ArrowRight className="size-3.5" />
            </Link>
            <Link
              href="/dashboard/owner/turfs"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "rounded-xl bg-card",
              )}
            >
              Go to My Turfs
            </Link>
          </div>
        </div>
      ) : null}

      <Card className="rounded-2xl border border-border bg-card shadow-[0_6px_24px_-16px_rgba(20,54,43,0.14)]">
        <CardContent className="p-6">
          <TurfForm
            submitLabel="Submit for approval"
            submittingLabel={submittingLabel}
            isSubmitting={isBusy}
            disabled={Boolean(partialFailure)}
            serverError={createMutation.error}
            onSubmit={handleSubmit}
          >
            <TurfPendingImagePicker
              files={pendingFiles}
              disabled={isBusy || Boolean(partialFailure)}
              onChange={setPendingFiles}
            />
          </TurfForm>
        </CardContent>
      </Card>
    </div>
  );
}
