"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { paymentApi } from "@/lib/payment-api";
import { queryKeys } from "@/lib/query-keys";
import type { AdminPaymentsQuery, PaymentsListQuery } from "@/types/payment";

export function useInitiatePayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookingId: string) => paymentApi.initiatePayment(bookingId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.payments.all });
    },
  });
}

export function useMyPayments(params: PaymentsListQuery = {}) {
  return useQuery({
    queryKey: queryKeys.payments.mine(params),
    queryFn: () => paymentApi.getMyPayments(params),
    placeholderData: keepPreviousData,
  });
}

export function useOwnerPayments(params: PaymentsListQuery = {}) {
  return useQuery({
    queryKey: queryKeys.payments.owner(params),
    queryFn: () => paymentApi.getOwnerPayments(params),
    placeholderData: keepPreviousData,
  });
}

export function useAdminPayments(params: AdminPaymentsQuery = {}) {
  return useQuery({
    queryKey: queryKeys.payments.adminList(params),
    queryFn: () => paymentApi.getAdminPayments(params),
    placeholderData: keepPreviousData,
  });
}
