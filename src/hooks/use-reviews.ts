"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { reviewApi } from "@/lib/review-api";
import type {
  CreateReviewPayload,
  TurfReviewsQuery,
  UpdateReviewPayload,
} from "@/types/review";

export function useTurfReviews(slug: string, params: TurfReviewsQuery = {}) {
  return useQuery({
    queryKey: queryKeys.reviews.list(slug, params),
    queryFn: () => reviewApi.getTurfReviews(slug, params),
    enabled: Boolean(slug),
    placeholderData: keepPreviousData,
    retry: (failureCount, error) => {
      if (error instanceof ApiError && error.status === 404) {
        return false;
      }
      return failureCount < 1;
    },
  });
}

export function useReviewEligibility(slug: string, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.reviews.eligibility(slug),
    queryFn: () => reviewApi.getEligibility(slug),
    enabled: Boolean(slug) && enabled,
  });
}

export function useCreateReview(slug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateReviewPayload) =>
      reviewApi.createReview(slug, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.reviews.byTurf(slug),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.turfs.detail(slug),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.turfs.lists() });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.bookings.mineLists(),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.wishlist.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.player(),
      });
    },
  });
}

export function useUpdateReview(slug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateReviewPayload;
    }) => reviewApi.updateReview(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.reviews.byTurf(slug),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.turfs.detail(slug),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.turfs.lists() });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.bookings.mineLists(),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.wishlist.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.player(),
      });
    },
  });
}

export function useDeleteReview(slug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => reviewApi.deleteReview(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.reviews.byTurf(slug),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.turfs.detail(slug),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.turfs.lists() });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.bookings.mineLists(),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.wishlist.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.player(),
      });
    },
  });
}
