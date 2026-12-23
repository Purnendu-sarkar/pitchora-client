"use client";

import { AlertTriangle, ImagePlus, Loader2, Trash2 } from "lucide-react";
import Image from "next/image";
import { useRef, useState, type ChangeEvent } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useDeleteTurfImage, useUploadTurfImages } from "@/hooks/use-turfs";
import { ApiError } from "@/lib/api-client";
import type { Turf } from "@/types/turf";

const MAX_IMAGES_PER_TURF = 8;
const MAX_FILES_PER_BATCH = 5;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function TurfImageManager({ turf }: { turf: Turf }) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [clientError, setClientError] = useState<string | null>(null);
  const [notConfiguredNotice, setNotConfiguredNotice] = useState<string | null>(
    null,
  );

  const uploadMutation = useUploadTurfImages(turf.id);
  const deleteMutation = useDeleteTurfImage(turf.id);

  const remainingSlots = Math.max(0, MAX_IMAGES_PER_TURF - turf.images.length);

  const handleFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const fileList = event.target.files;
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);
    event.target.value = "";
    setClientError(null);

    if (files.length > MAX_FILES_PER_BATCH) {
      setClientError(
        `You can upload at most ${MAX_FILES_PER_BATCH} images at a time.`,
      );
      return;
    }

    if (turf.images.length + files.length > MAX_IMAGES_PER_TURF) {
      setClientError(
        `A turf can have at most ${MAX_IMAGES_PER_TURF} images (${remainingSlots} slots remaining).`,
      );
      return;
    }

    for (const file of files) {
      if (!ALLOWED_TYPES.has(file.type)) {
        setClientError("Only JPEG, PNG, and WebP images are allowed.");
        return;
      }
      if (file.size > MAX_FILE_BYTES) {
        setClientError(`"${file.name}" exceeds the 5 MB file limit.`);
        return;
      }
    }

    uploadMutation.mutate(files, {
      onSuccess: () => {
        setNotConfiguredNotice(null);
        toast.success("Turf images uploaded");
      },
      onError: (error) => {
        if (error instanceof ApiError && error.status === 503) {
          setNotConfiguredNotice(error.message);
          return;
        }
        const message =
          error instanceof Error ? error.message : "Failed to upload images.";
        setClientError(message);
        toast.error(message);
      },
    });
  };

  const handleDeleteConfirm = () => {
    if (!deleteTargetId) return;

    deleteMutation.mutate(deleteTargetId, {
      onSuccess: () => {
        setDeleteTargetId(null);
        toast.success("Image deleted");
      },
      onError: (error) => {
        toast.error(
          error instanceof Error ? error.message : "Failed to delete image.",
        );
      },
    });
  };

  return (
    <Card className="border border-border shadow-none">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="text-base font-semibold">
            Turf Photos ({turf.images.length}/{MAX_IMAGES_PER_TURF})
          </CardTitle>
          <CardDescription>
            JPEG, PNG, or WebP up to 5 MB each (max 5 per upload, 8 total).
          </CardDescription>
        </div>

        <div>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="hidden"
            onChange={handleFileSelect}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={uploadMutation.isPending || remainingSlots === 0}
            onClick={() => inputRef.current?.click()}
          >
            {uploadMutation.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <ImagePlus className="size-4" />
                Upload photos
              </>
            )}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {notConfiguredNotice ? (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900"
          >
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-700" />
            <div>
              <p className="font-medium">{notConfiguredNotice}</p>
              <p className="text-xs text-amber-800">
                Cloudinary credentials are not configured on the server yet. You
                can still update all turf details above.
              </p>
            </div>
          </div>
        ) : null}

        {clientError ? (
          <p role="alert" className="text-sm text-destructive">
            {clientError}
          </p>
        ) : null}

        {turf.images.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
            No photos uploaded yet. Public cards display the Pitchora turf
            placeholder until photos are added.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {turf.images.map((img) => (
              <div
                key={img.id}
                className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-muted"
              >
                <Image
                  src={img.url}
                  alt={turf.name}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon-xs"
                  aria-label="Delete photo"
                  onClick={() => setDeleteTargetId(img.id)}
                  className="absolute top-2 right-2 opacity-90 shadow-sm"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <ConfirmDialog
        open={Boolean(deleteTargetId)}
        onOpenChange={(open) => {
          if (!open) setDeleteTargetId(null);
        }}
        title="Delete photo?"
        description="This removes the photo from the turf listing and Cloudinary storage."
        confirmLabel="Delete photo"
        isPending={deleteMutation.isPending}
        onConfirm={handleDeleteConfirm}
      />
    </Card>
  );
}
