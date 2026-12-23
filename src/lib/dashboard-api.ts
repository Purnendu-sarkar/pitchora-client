import { apiClient, type ApiResponse } from "@/lib/api-client";
import type {
  AdminDashboardStats,
  OwnerDashboardStats,
  PlayerDashboardStats,
} from "@/types/dashboard";

export const dashboardApi = {
  getPlayerDashboard: async (): Promise<PlayerDashboardStats> => {
    const response =
      await apiClient.get<ApiResponse<PlayerDashboardStats>>(
        "/dashboard/player",
      );
    return response.data;
  },

  getOwnerDashboard: async (): Promise<OwnerDashboardStats> => {
    const response =
      await apiClient.get<ApiResponse<OwnerDashboardStats>>(
        "/dashboard/owner",
      );
    return response.data;
  },

  getAdminDashboard: async (): Promise<AdminDashboardStats> => {
    const response =
      await apiClient.get<ApiResponse<AdminDashboardStats>>(
        "/dashboard/admin",
      );
    return response.data;
  },
};
