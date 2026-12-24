import { apiClient, type ApiResponse } from "@/lib/api-client";
import type { Role, User, UserStatus } from "@/types/auth";
import type { Booking } from "@/types/booking";
import type {
  AdminBookingsQuery,
  AdminUserDetailsResult,
  AdminUsersQuery,
  AdminUsersResult,
} from "@/types/dashboard";
import type { PaginatedResponse } from "@/types/turf";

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

export const adminApi = {
  getUsers: async (params: AdminUsersQuery = {}): Promise<AdminUsersResult> => {
    const response = await apiClient.get<ApiResponse<AdminUsersResult>>(
      `/admin/users${buildQueryString({ ...params })}`,
    );
    return response.data;
  },

  getUserDetails: async (id: string): Promise<AdminUserDetailsResult> => {
    const response = await apiClient.get<ApiResponse<AdminUserDetailsResult>>(
      `/admin/users/${encodeURIComponent(id)}/details`,
    );
    return response.data;
  },

  updateUserRole: async (
    id: string,
    role: Role,
  ): Promise<{ user: User; message: string }> => {
    const response = await apiClient.patch<ApiResponse<{ user: User }>>(
      `/admin/users/${encodeURIComponent(id)}/role`,
      { role },
    );
    return { user: response.data.user, message: response.message };
  },

  updateUserStatus: async (
    id: string,
    status: UserStatus,
  ): Promise<{ user: User; message: string }> => {
    const response = await apiClient.patch<ApiResponse<{ user: User }>>(
      `/admin/users/${encodeURIComponent(id)}/status`,
      { status },
    );
    return { user: response.data.user, message: response.message };
  },

  getBookings: (params: AdminBookingsQuery = {}) =>
    apiClient.get<PaginatedResponse<Booking>>(
      `/admin/bookings${buildQueryString({ ...params })}`,
    ),
};
