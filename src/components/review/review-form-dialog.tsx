"use client";

import { Loader2, Star } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCreateReview, useUpdateReview } from "@/hooks/use-reviews";
import { cn } from "@/lib/utils";

export const MAX_REVIEW_COMMENT_LENGTH = 500;

export function StarDisplay({
  rating,
  size = "sm",
}: {
  rating: number;
  size?: "sm" | "md";
}) {
  const iconClass = size === "md" ? "size-4" : "size-3.5";
  return (
    <span
      className="inline-flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={cn(
            iconClass,
            value <= rating
              ? "fill-amber-400 text-amber-500"
              : "text-muted-foreground/35",
          )}
        />
      ))}
    </span>
  );
}

export function StarPicker({
  value,
  onChange,
  disabled,
}: {
  value: number;
  onChange: (rating: number) => void;
  disabled?: boolean;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const activeRating = hovered ?? value;

  return (
    <div
      role="radiogroup"
      aria-label="Star rating"
      className="inline-flex items-center gap-1"
      onMouseLeave={() => setHovered(null)}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= activeRating;
        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`Rate ${star} out of 5 stars`}
            disabled={disabled}
            onMouseEnter={() => setHovered(star)}
            onClick={() => onChange(star)}
            className="rounded-md p-1 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
          >
            <Star
              className={cn(
                "size-6 transition-colors",
                filled
                  ? "fill-amber-400 text-amber-500"
                  : "text-muted-foreground/40",
              )}
            />
          </button>
        );
      })}
      <span className="ml-2 text-xs font-medium text-muted-foreground">
        {value > 0 ? `${value} / 5` : "Select rating"}
      </span>
    </div>
  );
}

export interface ReviewDialogTarget {
  mode: "create" | "edit";
  turfSlug: string;
  turfName: string;
  reviewId?: string;
  initialRating?: number;
  initialComment?: string | null;
}

function ReviewDialogForm({
  target,
  onOpenChange,
}: {
  target: ReviewDialogTarget;
  onOpenChange: (open: boolean) => void;
}) {
  const createMutation = useCreateReview(target.turfSlug);
  const updateMutation = useUpdateReview(target.turfSlug);
  const isPending = createMutation.isPending || updateMutation.isPending;

  const [rating, setRating] = useState(target.initialRating ?? 5);
  const [comment, setComment] = useState(target.initialComment ?? "");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (rating < 1 || rating > 5) {
      toast.error("Please select a star rating between 1 and 5.");
      return;
    }

    const trimmed = comment.trim();

    if (target.mode === "create") {
      createMutation.mutate(
        {
          rating,
          comment: trimmed ? trimmed : undefined,
        },
        {
          onSuccess: (res) => {
            onOpenChange(false);
            toast.success(res.message);
          },
          onError: (err) => {
            toast.error(
              err instanceof Error ? err.message : "Could not submit review.",
            );
          },
        },
      );
      return;
    }

    if (!target.reviewId) return;
    updateMutation.mutate(
      {
        id: target.reviewId,
        payload: {
          rating,
          comment: trimmed ? trimmed : null,
        },
      },
      {
        onSuccess: (res) => {
          onOpenChange(false);
          toast.success(res.message);
        },
        onError: (err) => {
          toast.error(
            err instanceof Error ? err.message : "Could not update review.",
          );
        },
      },
    );
  };

  const isEdit = target.mode === "edit";

  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle className="font-serif text-xl text-primary">
          {isEdit ? "Edit Your Review" : "Write a Review"}
        </DialogTitle>
        <DialogDescription>
          {isEdit
            ? "Update your rating and feedback"
            : "Share your match experience"}{" "}
          for {target.turfName}.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-4 py-4">
        <div className="space-y-1.5">
          <Label>Rating</Label>
          <StarPicker
            value={rating}
            onChange={setRating}
            disabled={isPending}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="dialog-review-comment">Comment (optional)</Label>
            <span className="text-xs text-muted-foreground">
              {comment.length} / {MAX_REVIEW_COMMENT_LENGTH}
            </span>
          </div>
          <Textarea
            id="dialog-review-comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={MAX_REVIEW_COMMENT_LENGTH}
            rows={3}
            disabled={isPending}
            placeholder="Share turf quality, floodlights, changing room or staff experience..."
          />
        </div>
      </div>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={() => onOpenChange(false)}
          className="rounded-xl"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isPending}
          className="rounded-xl bg-lime font-semibold text-lime-foreground hover:bg-lime/90"
        >
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              {isEdit ? "Saving..." : "Submitting..."}
            </>
          ) : isEdit ? (
            "Save changes"
          ) : (
            "Submit review"
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function ReviewFormDialog({
  target,
  onOpenChange,
}: {
  target: ReviewDialogTarget | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog
      open={Boolean(target)}
      onOpenChange={(open) => {
        if (!open) {
          onOpenChange(false);
        }
      }}
    >
      <DialogContent>
        {target ? (
          <ReviewDialogForm
            key={`${target.mode}:${target.turfSlug}:${target.reviewId ?? "new"}`}
            target={target}
            onOpenChange={onOpenChange}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
