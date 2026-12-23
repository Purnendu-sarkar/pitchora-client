"use client";

import { useQuery } from "@tanstack/react-query";
import { dashboardApi } from "@/lib/dashboard-api";
import { queryKeys } from "@/lib/query-keys";

export function usePlayerDashboard() {
  return useQuery({
    queryKey: queryKeys.dashboard.player(),
    queryFn: () => dashboardApi.getPlayerDashboard(),
    staleTime: 30 * 1000,
  });
}

export function useOwnerDashboard() {
  return useQuery({
    queryKey: queryKeys.dashboard.owner(),
    queryFn: () => dashboardApi.getOwnerDashboard(),
    staleTime: 30 * 1000,
  });
}

export function useAdminDashboard() {
  return useQuery({
    queryKey: queryKeys.dashboard.admin(),
    queryFn: () => dashboardApi.getAdminDashboard(),
    staleTime: 30 * 1000,
  });
}
