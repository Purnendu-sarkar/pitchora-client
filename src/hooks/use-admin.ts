"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { adminApi } from "@/lib/admin-api";
import { queryKeys } from "@/lib/query-keys";
import type { Role, UserStatus } from "@/types/auth";
import type { AdminBookingsQuery, AdminUsersQuery } from "@/types/dashboard";

export function useAdminUsers(params: AdminUsersQuery = {}) {
  return useQuery({
    queryKey: queryKeys.adminUsers.list(params),
    queryFn: () => adminApi.getUsers(params),
    placeholderData: keepPreviousData,
  });
}

export function useAdminUserDetails(userId: string | null) {
  return useQuery({
    queryKey: queryKeys.adminUsers.detail(userId ?? ""),
    queryFn: () => adminApi.getUserDetails(userId!),
    enabled: Boolean(userId),
  });
}

export function useUpdateUserRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, role }: { id: string; role: Role }) =>
      adminApi.updateUserRole(id, role),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.adminUsers.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
    },
  });
}

export function useUpdateUserStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: UserStatus }) =>
      adminApi.updateUserStatus(id, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.adminUsers.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
    },
  });
}

export function useAdminBookings(params: AdminBookingsQuery = {}) {
  return useQuery({
    queryKey: queryKeys.bookings.adminList(params),
    queryFn: () => adminApi.getBookings(params),
    placeholderData: keepPreviousData,
  });
}
