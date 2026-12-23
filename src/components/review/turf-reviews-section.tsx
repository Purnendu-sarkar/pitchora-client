"use client";

import {
  CheckCircle2,
  Loader2,
  MessageSquare,
  Pencil,
  Star,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import {
  useCreateReview,
  useDeleteReview,
  useReviewEligibility,
  useTurfReviews,
  useUpdateReview,
} from "@/hooks/use-reviews";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Review } from "@/types/review";

const MAX_COMMENT_LENGTH = 500;

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function StarDisplay({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" }) {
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

function StarPicker({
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

function ReviewsSkeleton() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Skeleton className="h-44 rounded-xl" />
        <Skeleton className="h-44 rounded-xl md:col-span-2" />
      </div>
      <Skeleton className="h-28 rounded-xl" />
      <Skeleton className="h-28 rounded-xl" />
    </div>
  );
}

export function TurfReviewsSection({ turfSlug }: { turfSlug: string }) {
  const { user } = useAuth();
  const isPlayer = user?.role === "PLAYER";

  const [page, setPage] = useState(1);
  const {
    data: reviewsData,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useTurfReviews(turfSlug, { page, limit: 5 });

  const eligibilityQuery = useReviewEligibility(turfSlug, isPlayer);

  const createMutation = useCreateReview(turfSlug);
  const updateMutation = useUpdateReview(turfSlug);
  const deleteMutation = useDeleteReview(turfSlug);

  // Create form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  // Edit dialog state
  const [editTarget, setEditTarget] = useState<Review | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");

  // Delete confirm state
  const [deleteTarget, setDeleteTarget] = useState<Review | null>(null);

  const handleCreateSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (rating < 1 || rating > 5) {
      toast.error("Please select a star rating between 1 and 5.");
      return;
    }

    const trimmed = comment.trim();
    createMutation.mutate(
      {
        rating,
        comment: trimmed ? trimmed : undefined,
      },
      {
        onSuccess: (res) => {
          setComment("");
          setRating(5);
          setPage(1);
          toast.success(res.message);
        },
        onError: (err) => {
          toast.error(
            err instanceof Error ? err.message : "Could not submit review.",
          );
        },
      },
    );
  };

  const openEditDialog = (review: Review) => {
    setEditTarget(review);
    setEditRating(review.rating);
    setEditComment(review.comment ?? "");
  };

  const handleEditSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;

    const trimmed = editComment.trim();
    updateMutation.mutate(
      {
        id: editTarget.id,
        payload: {
          rating: editRating,
          comment: trimmed ? trimmed : null,
        },
      },
      {
        onSuccess: (res) => {
          setEditTarget(null);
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

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: (res) => {
        setDeleteTarget(null);
        toast.success(res.message);
      },
      onError: (err) => {
        toast.error(
          err instanceof Error ? err.message : "Could not delete review.",
        );
      },
    });
  };

  const summary = reviewsData?.summary;
  const items = reviewsData?.items ?? [];
  const pagination = reviewsData?.pagination;
  const eligibility = eligibilityQuery.data;

  return (
    <section id="reviews" className="scroll-mt-24 space-y-6 pt-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-serif text-2xl font-semibold tracking-tight text-primary">
            Player Reviews
          </h2>
          <p className="text-sm text-muted-foreground">
            Verified ratings from players who completed a booking here.
          </p>
        </div>
      </div>

      {isPending ? (
        <ReviewsSkeleton />
      ) : isError ? (
        <ErrorState
          title="Could not load reviews"
          message={
            error instanceof Error ? error.message : "Failed to fetch reviews."
          }
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      ) : (
        <div className="space-y-6">
          {/* Summary + distribution */}
          {summary ? (
            <Card className="rounded-2xl border border-border bg-cream/70 shadow-none">
              <CardContent className="grid grid-cols-1 gap-6 p-5 md:grid-cols-3 md:items-center">
                <div className="space-y-1.5 md:border-r md:border-border md:pr-6">
                  <div className="flex items-baseline gap-2">
                    <span className="font-serif text-4xl font-semibold tracking-tight text-primary">
                      {summary.avgRating !== null
                        ? summary.avgRating.toFixed(1)
                        : "—"}
                    </span>
                    <span className="text-sm text-muted-foreground">/ 5</span>
                  </div>
                  <StarDisplay
                    rating={Math.round(summary.avgRating ?? 0)}
                    size="md"
                  />
                  <p className="text-xs text-muted-foreground">
                    Based on {summary.reviewCount}{" "}
                    {summary.reviewCount === 1 ? "review" : "reviews"}
                  </p>
                </div>

                <div className="space-y-2 md:col-span-2">
                  {summary.distribution.map((bucket) => {
                    const pct =
                      summary.reviewCount > 0
                        ? Math.round((bucket.count / summary.reviewCount) * 100)
                        : 0;
                    return (
                      <div
                        key={bucket.rating}
                        className="flex items-center gap-3 text-xs"
                      >
                        <span className="w-8 shrink-0 font-medium text-foreground">
                          {bucket.rating} ★
                        </span>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-primary transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="w-10 shrink-0 text-right text-muted-foreground">
                          {bucket.count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ) : null}

          {/* Eligibility / write / login block */}
          {!user ? (
            <Card className="border border-border bg-muted/30 shadow-none">
              <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted-foreground">
                  Played here recently? Sign in with your player account to leave a review.
                </p>
                <Link
                  href={`/login?next=${encodeURIComponent(`/turfs/${turfSlug}#reviews`)}`}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "shrink-0",
                  )}
                >
                  Sign in to review
                </Link>
              </CardContent>
            </Card>
          ) : isPlayer && eligibility ? (
            eligibility.canReview ? (
              <Card className="border border-primary/25 shadow-none">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Write a Review</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label>Your rating</Label>
                      <StarPicker
                        value={rating}
                        onChange={setRating}
                        disabled={createMutation.isPending}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="review-comment">
                          Comment (optional)
                        </Label>
                        <span className="text-xs text-muted-foreground">
                          {comment.length} / {MAX_COMMENT_LENGTH}
                        </span>
                      </div>
                      <Textarea
                        id="review-comment"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        maxLength={MAX_COMMENT_LENGTH}
                        rows={3}
                        disabled={createMutation.isPending}
                        placeholder="Share turf quality, floodlights, changing room or staff experience..."
                      />
                    </div>

                    <Button
                      type="submit"
                      size="sm"
                      disabled={createMutation.isPending}
                    >
                      {createMutation.isPending ? (
                        <>
                          <Loader2 className="size-4 animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        "Submit review"
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            ) : eligibility.reason === "ALREADY_REVIEWED" &&
              eligibility.myReview ? (
              <Card className="border border-primary/25 bg-primary/5 shadow-none">
                <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                    <div className="space-y-0.5">
                      <p className="text-sm font-medium text-foreground">
                        You reviewed this turf ({eligibility.myReview.rating}/5)
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Players can leave one review per turf and update or remove it anytime.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={() => openEditDialog(eligibility.myReview!)}
                    >
                      <Pencil className="size-3" />
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      className="text-destructive hover:text-destructive"
                      onClick={() => setDeleteTarget(eligibility.myReview!)}
                    >
                      <Trash2 className="size-3" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <p className="text-xs text-muted-foreground">
                Complete a booking at this turf to leave a verified review.
              </p>
            )
          ) : null}

          {/* Review list */}
          {items.length === 0 ? (
            <EmptyState
              icon={<MessageSquare className="size-5" />}
              title="No reviews yet"
              description="Reviews from players appear here after they complete a match at this venue."
            />
          ) : (
            <div className="space-y-3">
              {items.map((review) => (
                <Card key={review.id} className="border border-border shadow-none">
                  <CardContent className="space-y-2.5 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <Avatar size="default">
                          {review.player.avatarUrl ? (
                            <AvatarImage
                              src={review.player.avatarUrl}
                              alt={review.player.name}
                            />
                          ) : null}
                          <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                            {getInitials(review.player.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-foreground">
                              {review.player.name}
                            </span>
                            {review.isMine ? (
                              <Badge
                                variant="secondary"
                                className="text-[10px] font-medium"
                              >
                                You
                              </Badge>
                            ) : null}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(review.createdAt)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <StarDisplay rating={review.rating} />
                        {review.isMine ? (
                          <div className="flex items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              aria-label="Edit review"
                              onClick={() => openEditDialog(review)}
                            >
                              <Pencil className="size-3.5" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              aria-label="Delete review"
                              className="text-destructive hover:text-destructive"
                              onClick={() => setDeleteTarget(review)}
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        ) : null}
                      </div>
                    </div>

                    {review.comment ? (
                      <p className="text-sm leading-relaxed text-foreground/90">
                        {review.comment}
                      </p>
                    ) : null}
                  </CardContent>
                </Card>
              ))}

              {pagination ? (
                <PaginationControls meta={pagination} onPageChange={setPage} />
              ) : null}
            </div>
          )}
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog
        open={Boolean(editTarget)}
        onOpenChange={(open) => {
          if (!open && !updateMutation.isPending) {
            setEditTarget(null);
          }
        }}
      >
        <DialogContent showCloseButton={!updateMutation.isPending}>
          <form onSubmit={handleEditSubmit}>
            <DialogHeader>
              <DialogTitle>Edit Your Review</DialogTitle>
              <DialogDescription>
                Update your star rating or feedback for this turf.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-1.5">
                <Label>Rating</Label>
                <StarPicker
                  value={editRating}
                  onChange={setEditRating}
                  disabled={updateMutation.isPending}
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="edit-review-comment">Comment (optional)</Label>
                  <span className="text-xs text-muted-foreground">
                    {editComment.length} / {MAX_COMMENT_LENGTH}
                  </span>
                </div>
                <Textarea
                  id="edit-review-comment"
                  value={editComment}
                  onChange={(e) => setEditComment(e.target.value)}
                  maxLength={MAX_COMMENT_LENGTH}
                  rows={3}
                  disabled={updateMutation.isPending}
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={updateMutation.isPending}
                onClick={() => setEditTarget(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save changes"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleteMutation.isPending) {
            setDeleteTarget(null);
          }
        }}
        title="Delete review?"
        description="This removes your rating and comment permanently from this turf."
        confirmLabel="Delete review"
        isPending={deleteMutation.isPending}
        onConfirm={handleDeleteConfirm}
      />
    </section>
  );
}
