import { apiClient, type ApiResponse } from "@/lib/api-client";
import type {
  CreateReviewPayload,
  Review,
  ReviewEligibility,
  TurfReviewsQuery,
  TurfReviewsResponse,
  UpdateReviewPayload,
} from "@/types/review";

function buildQueryString(
  params: Record<string, string | number | undefined>,
): string {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") {
      continue;
    }
    searchParams.set(key, String(value));
  }
  const qs = searchParams.toString();
  return qs ? `?${qs}` : "";
}

export const reviewApi = {
  getTurfReviews: async (
    slug: string,
    params: TurfReviewsQuery = {},
  ): Promise<TurfReviewsResponse> => {
    const response = await apiClient.get<ApiResponse<TurfReviewsResponse>>(
      `/turfs/${encodeURIComponent(slug)}/reviews${buildQueryString({ ...params })}`,
    );
    return response.data;
  },

  getEligibility: async (slug: string): Promise<ReviewEligibility> => {
    const response = await apiClient.get<ApiResponse<ReviewEligibility>>(
      `/turfs/${encodeURIComponent(slug)}/reviews/eligibility`,
    );
    return response.data;
  },

  createReview: async (
    slug: string,
    payload: CreateReviewPayload,
  ): Promise<{ review: Review; message: string }> => {
    const response = await apiClient.post<ApiResponse<Review>>(
      `/turfs/${encodeURIComponent(slug)}/reviews`,
      payload,
    );
    return { review: response.data, message: response.message };
  },

  updateReview: async (
    id: string,
    payload: UpdateReviewPayload,
  ): Promise<{ review: Review; message: string }> => {
    const response = await apiClient.patch<ApiResponse<Review>>(
      `/reviews/${encodeURIComponent(id)}`,
      payload,
    );
    return { review: response.data, message: response.message };
  },

  deleteReview: async (id: string): Promise<{ message: string }> => {
    const response = await apiClient.delete<ApiResponse<{ id: string }>>(
      `/reviews/${encodeURIComponent(id)}`,
    );
    return { message: response.message };
  },
};
