"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { ApiError } from "@/lib/api-client";
import { bookingApi } from "@/lib/booking-api";
import { queryKeys } from "@/lib/query-keys";
import type {
  BookingReasonPayload,
  CreateBookingPayload,
  MyBookingsQuery,
  OwnerBookingsQuery,
} from "@/types/booking";

export function useTurfAvailability(slug: string, date: string) {
  return useQuery({
    queryKey: queryKeys.turfs.availability(slug, date),
    queryFn: () => bookingApi.getTurfAvailability(slug, date),
    enabled: Boolean(slug && date),
    staleTime: 30 * 1000,
    retry: (failureCount, error) => {
      if (
        error instanceof ApiError &&
        (error.status === 400 || error.status === 404)
      ) {
        return false;
      }
      return failureCount < 1;
    },
  });
}

export function useMyBookings(params: MyBookingsQuery = {}) {
  return useQuery({
    queryKey: queryKeys.bookings.mine(params),
    queryFn: () => bookingApi.getMyBookings(params),
    placeholderData: keepPreviousData,
  });
}

export function useOwnerBookings(params: OwnerBookingsQuery = {}) {
  return useQuery({
    queryKey: queryKeys.bookings.owner(params),
    queryFn: () => bookingApi.getOwnerBookings(params),
    placeholderData: keepPreviousData,
  });
}

export function useBooking(id: string | null) {
  return useQuery({
    queryKey: queryKeys.bookings.detail(id ?? ""),
    queryFn: () => bookingApi.getBookingById(id!),
    enabled: Boolean(id),
    retry: (failureCount, error) => {
      if (
        error instanceof ApiError &&
        (error.status === 404 || error.status === 401 || error.status === 403)
      ) {
        return false;
      }
      return failureCount < 1;
    },
  });
}

export function useCreateBooking(turfSlug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateBookingPayload) =>
      bookingApi.createBooking(payload),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.turfs.availability(turfSlug, variables.bookingDate),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all,
      });
    },
  });
}

export function useApproveBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => bookingApi.approveBooking(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.turfs.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all,
      });
    },
  });
}

export function useRejectBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload?: BookingReasonPayload;
    }) => bookingApi.rejectBooking(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.turfs.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all,
      });
    },
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload?: BookingReasonPayload;
    }) => bookingApi.cancelBooking(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.turfs.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all,
      });
    },
  });
}

export function useCompleteBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => bookingApi.completeBooking(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
    },
  });
}
