"use client";

import { ImagePlus, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  MAX_TURF_FILES_PER_BATCH,
  validateTurfImageBatch,
} from "@/lib/turf-image-validation";

export function TurfPendingImagePicker({
  files,
  disabled,
  onChange,
}: {
  files: File[];
  disabled?: boolean;
  onChange: (nextFiles: File[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);

  const previews = useMemo(
    () =>
      files.map((file) => ({
        file,
        url: URL.createObjectURL(file),
      })),
    [files],
  );

  useEffect(() => {
    return () => {
      for (const item of previews) {
        URL.revokeObjectURL(item.url);
      }
    };
  }, [previews]);

  const handleSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files ? Array.from(event.target.files) : [];
    event.target.value = "";
    if (selected.length === 0) return;

    setError(null);
    const validationError = validateTurfImageBatch(
      selected,
      files.length,
      MAX_TURF_FILES_PER_BATCH,
    );
    if (validationError) {
      setError(
        validationError.replace(
          `at most ${MAX_TURF_FILES_PER_BATCH} images (`,
          `up to ${MAX_TURF_FILES_PER_BATCH} images before submitting (`,
        ),
      );
      return;
    }

    onChange([...files, ...selected]);
  };

  const handleRemove = (index: number) => {
    setError(null);
    onChange(files.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3 rounded-2xl border border-border/80 bg-cream/60 p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-0.5">
          <Label className="text-sm font-medium">
            Turf photos ({files.length}/{MAX_TURF_FILES_PER_BATCH} optional)
          </Label>
          <p className="text-xs text-muted-foreground">
            Select up to 5 JPEG, PNG, or WebP images (5 MB each) to upload right
            after creating the listing.
          </p>
        </div>

        <div>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="hidden"
            onChange={handleSelect}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || files.length >= MAX_TURF_FILES_PER_BATCH}
            onClick={() => inputRef.current?.click()}
            className="gap-1.5 rounded-xl bg-card"
          >
            <ImagePlus className="size-4" />
            Choose photos
          </Button>
        </div>
      </div>

      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}

      {previews.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {previews.map((item, idx) => (
            <div
              key={`${item.file.name}-${item.file.size}-${idx}`}
              className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-muted"
            >
              {/* Local object URL preview before upload */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.url}
                alt={item.file.name}
                className="h-full w-full object-cover"
              />
              {!disabled ? (
                <button
                  type="button"
                  aria-label={`Remove ${item.file.name}`}
                  onClick={() => handleRemove(idx)}
                  className="absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-full bg-surface-deep/85 text-white transition-transform hover:scale-105"
                >
                  <X className="size-3.5" />
                </button>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
