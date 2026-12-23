import type { PaginationMeta } from "@/types/turf";

export interface ReviewPlayer {
  id: string;
  name: string;
  avatarUrl: string | null;
}

export interface Review {
  id: string;
  turfId: string;
  bookingId: string | null;
  rating: number;
  comment: string | null;
  createdAt: string;
  updatedAt: string;
  player: ReviewPlayer;
  isMine: boolean;
}

export interface RatingDistributionItem {
  rating: number;
  count: number;
}

export interface TurfReviewsSummary {
  avgRating: number | null;
  reviewCount: number;
  distribution: RatingDistributionItem[];
}

export interface TurfReviewsResponse {
  items: Review[];
  pagination: PaginationMeta;
  summary: TurfReviewsSummary;
}

export type ReviewEligibilityReason =
  | "NO_COMPLETED_BOOKING"
  | "ALREADY_REVIEWED"
  | null;

export interface ReviewEligibility {
  canReview: boolean;
  reason: ReviewEligibilityReason;
  myReview: Review | null;
}

export interface TurfReviewsQuery {
  page?: number;
  limit?: number;
}

export interface CreateReviewPayload {
  rating: number;
  comment?: string;
}

export interface UpdateReviewPayload {
  rating?: number;
  comment?: string | null;
}
